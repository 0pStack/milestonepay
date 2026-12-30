// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

/// @title MilestoneEscrow
/// @notice Holds a freelance budget in escrow and pays it out milestone by milestone: when the
/// client approves, after a 7-day review period, or by the arbiter's decision.
/// @dev One contract holds the ETH of every project, so each transfer only moves amounts stored
/// for that project, never the contract's balance, and follows checks-effects-interactions
/// behind nonReentrant.
contract MilestoneEscrow is ReentrancyGuardTransient {
    /// @notice Lifecycle of a project: Created until the freelancer accepts, Active while work goes
    /// on, then Completed when every milestone is paid or resolved, or Cancelled by the client.
    enum ProjectStatus {
        Created,
        Active,
        Completed,
        Cancelled
    }

    /// @notice Lifecycle of one milestone: Pending until submitted (or Cancelled with its project),
    /// Submitted while the client reviews, then Paid, or Disputed and later Resolved.
    enum MilestoneState {
        Pending,
        Submitted,
        Paid,
        Disputed,
        Resolved,
        Cancelled
    }

    /// @notice One payment step of a project.
    /// @dev submittedAt is 0 until the freelancer submits; the review period counts from it.
    struct Milestone {
        uint256 amount;
        MilestoneState state;
        uint256 submittedAt;
    }

    /// @notice The three parties of a project, its title and its status.
    struct Project {
        address client;
        address freelancer;
        address arbiter;
        string title;
        ProjectStatus status;
    }

    /// @notice How long the client has to dispute a submitted milestone. After it the freelancer
    /// can claim the payment; the client can still approve until the freelancer claims.
    uint256 public constant REVIEW_PERIOD = 7 days;
    /// @notice Most milestones one project can have, which keeps every loop over them short.
    uint256 public constant MAX_MILESTONES = 10;
    /// @notice Longest title in bytes. Letters such as å, ä and ö take two bytes each.
    uint256 public constant MAX_TITLE_LENGTH = 100;

    /// @notice Number of projects created. Project ids run from 1 to projectCount.
    uint256 public projectCount;

    mapping(uint256 => Project) private projects;
    mapping(uint256 => Milestone[]) private milestones;

    /// @notice The caller is not the client of this project.
    error NotClient();
    /// @notice The caller is not the freelancer of this project.
    error NotFreelancer();
    /// @notice The caller is not the arbiter of this project.
    error NotArbiter();
    /// @notice The project is not in a status that allows this action.
    error InvalidProjectStatus();
    /// @notice The milestone is not in a state that allows this action.
    error InvalidMilestoneState();
    /// @notice No project has this id.
    error ProjectNotFound();
    /// @notice The freelancer or the arbiter is the zero address.
    error ZeroAddress();
    /// @notice The client, the freelancer and the arbiter must be three different addresses.
    error DuplicateAddress();
    /// @notice The title is longer than MAX_TITLE_LENGTH bytes.
    error TitleTooLong();
    /// @notice A project needs between 1 and MAX_MILESTONES milestones.
    error InvalidMilestoneCount();
    /// @notice A milestone amount is zero.
    error ZeroAmount();
    /// @notice The ETH sent is not exactly the sum of the milestone amounts.
    error IncorrectPayment();
    /// @notice The project has no milestone with this id.
    error MilestoneNotFound();
    /// @notice The receiver did not accept the ETH, so the whole call is reverted.
    error TransferFailed();
    /// @notice The freelancer tried to claim before the review period ended.
    error ReviewPeriodNotOver();
    /// @notice The client tried to dispute after the review period ended.
    error ReviewPeriodOver();
    /// @notice A dispute can only be won by the client or the freelancer.
    error InvalidWinner();
    /// @notice The project cannot be cancelled while a milestone is submitted or disputed.
    error MilestoneInReview();

    /// @notice A client created a project and deposited its whole budget.
    /// @param projectId The new project's id.
    /// @param client The address that created and funded the project.
    /// @param freelancer The address that does the work and receives the payments.
    /// @param arbiter The address that decides disputes.
    /// @param totalAmount The deposit in wei, the sum of all milestone amounts.
    event ProjectCreated(
        uint256 projectId,
        address indexed client,
        address indexed freelancer,
        address indexed arbiter,
        uint256 totalAmount
    );
    /// @notice The freelancer accepted the project, so work can start.
    /// @param projectId The project's id.
    event ProjectAccepted(uint256 indexed projectId);
    /// @notice The client cancelled the project and got back what was not yet paid.
    /// @param projectId The project's id.
    /// @param refund The wei sent back to the client.
    event ProjectCancelled(uint256 indexed projectId, uint256 refund);
    /// @notice Every milestone of the project is paid or resolved.
    /// @param projectId The project's id.
    event ProjectCompleted(uint256 indexed projectId);

    /// @notice The freelancer delivered a milestone; the review period starts now.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    event MilestoneSubmitted(
        uint256 indexed projectId,
        uint256 indexed milestoneId
    );

    /// @notice A milestone was paid to the freelancer, after approval or after the review period.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    /// @param amount The wei paid out.
    event MilestonePaid(
        uint256 indexed projectId,
        uint256 indexed milestoneId,
        uint256 amount
    );

    /// @notice The client disputed a submitted milestone; its payment waits for the arbiter.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    event DisputeOpened(uint256 indexed projectId, uint256 indexed milestoneId);

    /// @notice The arbiter decided a dispute and the milestone's amount went to the winner.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    /// @param winner The client or the freelancer, whoever the arbiter chose.
    /// @param amount The wei paid out.
    event DisputeResolved(
        uint256 indexed projectId,
        uint256 indexed milestoneId,
        address winner,
        uint256 amount
    );

    /// @dev A project exists once it has a client: createProject always sets msg.sender as client,
    /// and nothing ever deletes a project, so id 0 and ids above projectCount are not found.
    modifier projectExists(uint256 projectId) {
        if (projects[projectId].client == address(0)) revert ProjectNotFound();
        _;
    }

    modifier onlyClient(uint256 projectId) {
        if (msg.sender != projects[projectId].client) revert NotClient();
        _;
    }

    modifier onlyFreelancer(uint256 projectId) {
        if (msg.sender != projects[projectId].freelancer) {
            revert NotFreelancer();
        }
        _;
    }

    modifier onlyArbiter(uint256 projectId) {
        if (msg.sender != projects[projectId].arbiter) revert NotArbiter();
        _;
    }

    /// @dev Milestone ids are array indexes, so they start at 0.
    modifier milestoneExists(uint256 projectId, uint256 milestoneId) {
        if (milestoneId >= milestones[projectId].length) {
            revert MilestoneNotFound();
        }
        _;
    }

    /// @notice Creates a project and locks its whole budget in the contract.
    /// @dev Every input check runs before anything is stored. msg.value must equal the sum.
    /// @param title A short name for the project, at most MAX_TITLE_LENGTH bytes.
    /// @param freelancer The address that will do the work and be paid.
    /// @param arbiter The address that will decide disputes. It must differ from both others.
    /// @param amounts The wei amount of each milestone, in order; none may be zero.
    /// @return projectId The new project's id.
    function createProject(
        string calldata title,
        address freelancer,
        address arbiter,
        uint256[] calldata amounts
    ) external payable returns (uint256 projectId) {
        if (freelancer == address(0) || arbiter == address(0)) {
            revert ZeroAddress();
        }
        if (
            freelancer == msg.sender ||
            arbiter == msg.sender ||
            freelancer == arbiter
        ) {
            revert DuplicateAddress();
        }
        if (bytes(title).length > MAX_TITLE_LENGTH) revert TitleTooLong();
        if (amounts.length == 0 || amounts.length > MAX_MILESTONES) {
            revert InvalidMilestoneCount();
        }

        uint256 total = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            if (amounts[i] == 0) revert ZeroAmount();
            total += amounts[i];
        }
        if (msg.value != total) revert IncorrectPayment();

        projectId = ++projectCount;

        projects[projectId] = Project({
            client: msg.sender,
            freelancer: freelancer,
            arbiter: arbiter,
            title: title,
            status: ProjectStatus.Created
        });

        for (uint256 i = 0; i < amounts.length; i++) {
            milestones[projectId].push(
                Milestone({
                    amount: amounts[i],
                    state: MilestoneState.Pending,
                    submittedAt: 0
                })
            );
        }

        emit ProjectCreated(
            projectId,
            msg.sender,
            freelancer,
            arbiter,
            msg.value
        );
    }

    /// @notice The freelancer accepts the project and its terms, which starts the work.
    /// @param projectId The project's id.
    function acceptProject(
        uint256 projectId
    ) external projectExists(projectId) onlyFreelancer(projectId) {
        Project storage project = projects[projectId];
        if (project.status != ProjectStatus.Created) {
            revert InvalidProjectStatus();
        }

        project.status = ProjectStatus.Active;

        emit ProjectAccepted(projectId);
    }

    /// @notice The freelancer marks a milestone as delivered, which starts the review period.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    function submitMilestone(
        uint256 projectId,
        uint256 milestoneId
    )
        external
        projectExists(projectId)
        onlyFreelancer(projectId)
        milestoneExists(projectId, milestoneId)
    {
        if (projects[projectId].status != ProjectStatus.Active) {
            revert InvalidProjectStatus();
        }
        Milestone storage milestone = milestones[projectId][milestoneId];
        if (milestone.state != MilestoneState.Pending) {
            revert InvalidMilestoneState();
        }

        milestone.state = MilestoneState.Submitted;
        milestone.submittedAt = block.timestamp;

        emit MilestoneSubmitted(projectId, milestoneId);
    }

    /// @notice The client approves a submitted milestone and the freelancer is paid at once.
    /// @dev Marked Paid before the ETH is sent (checks-effects-interactions), so a callback sees
    /// final state; nonReentrant also blocks re-entry into the four functions that send ETH.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    function approveMilestone(
        uint256 projectId,
        uint256 milestoneId
    )
        external
        nonReentrant
        projectExists(projectId)
        onlyClient(projectId)
        milestoneExists(projectId, milestoneId)
    {
        Milestone storage milestone = milestones[projectId][milestoneId];
        if (milestone.state != MilestoneState.Submitted) {
            revert InvalidMilestoneState();
        }

        uint256 amount = milestone.amount;
        milestone.state = MilestoneState.Paid;

        emit MilestonePaid(projectId, milestoneId, amount);
        _completeIfFinished(projectId);

        _sendEth(projects[projectId].freelancer, amount);
    }

    /// @notice The freelancer claims a submitted milestone that the client neither approved nor
    /// disputed within REVIEW_PERIOD.
    /// @dev A milestone that was never submitted has submittedAt 0 and would pass the time check
    /// alone; the Submitted state check is what stops it from being claimed.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    function claimAfterTimeout(
        uint256 projectId,
        uint256 milestoneId
    )
        external
        nonReentrant
        projectExists(projectId)
        onlyFreelancer(projectId)
        milestoneExists(projectId, milestoneId)
    {
        Milestone storage milestone = milestones[projectId][milestoneId];
        if (milestone.state != MilestoneState.Submitted) {
            revert InvalidMilestoneState();
        }
        if (block.timestamp < milestone.submittedAt + REVIEW_PERIOD) {
            revert ReviewPeriodNotOver();
        }

        uint256 amount = milestone.amount;
        milestone.state = MilestoneState.Paid;

        emit MilestonePaid(projectId, milestoneId, amount);
        _completeIfFinished(projectId);

        _sendEth(projects[projectId].freelancer, amount);
    }

    /// @notice The client disputes a submitted milestone within the review period. No ETH moves;
    /// the milestone waits for the arbiter.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    function openDispute(
        uint256 projectId,
        uint256 milestoneId
    )
        external
        projectExists(projectId)
        onlyClient(projectId)
        milestoneExists(projectId, milestoneId)
    {
        Milestone storage milestone = milestones[projectId][milestoneId];
        if (milestone.state != MilestoneState.Submitted) {
            revert InvalidMilestoneState();
        }
        if (block.timestamp >= milestone.submittedAt + REVIEW_PERIOD) {
            revert ReviewPeriodOver();
        }

        milestone.state = MilestoneState.Disputed;

        emit DisputeOpened(projectId, milestoneId);
    }

    /// @notice The arbiter decides a disputed milestone and its amount goes to the winner.
    /// @param projectId The project's id.
    /// @param milestoneId The milestone's index, starting at 0.
    /// @param winner The client or the freelancer.
    function resolveDispute(
        uint256 projectId,
        uint256 milestoneId,
        address winner
    )
        external
        nonReentrant
        projectExists(projectId)
        onlyArbiter(projectId)
        milestoneExists(projectId, milestoneId)
    {
        Project storage project = projects[projectId];
        Milestone storage milestone = milestones[projectId][milestoneId];
        if (milestone.state != MilestoneState.Disputed) {
            revert InvalidMilestoneState();
        }
        if (winner != project.client && winner != project.freelancer) {
            revert InvalidWinner();
        }

        uint256 amount = milestone.amount;
        milestone.state = MilestoneState.Resolved;

        emit DisputeResolved(projectId, milestoneId, winner, amount);
        _completeIfFinished(projectId);

        _sendEth(winner, amount);
    }

    /// @notice The client cancels the project and gets back every milestone that is still Pending.
    /// @dev Refused while a milestone is Submitted or Disputed, so work under review cannot be
    /// taken back. The refund is the sum of this project's Pending amounts, never the contract's
    /// balance, because the contract holds the ETH of every project.
    /// @param projectId The project's id.
    function cancelProject(
        uint256 projectId
    ) external nonReentrant projectExists(projectId) onlyClient(projectId) {
        Project storage project = projects[projectId];
        if (
            project.status != ProjectStatus.Created &&
            project.status != ProjectStatus.Active
        ) {
            revert InvalidProjectStatus();
        }

        Milestone[] storage list = milestones[projectId];
        uint256 refund = 0;
        for (uint256 i = 0; i < list.length; i++) {
            MilestoneState state = list[i].state;
            if (
                state == MilestoneState.Submitted ||
                state == MilestoneState.Disputed
            ) {
                revert MilestoneInReview();
            }
            if (state == MilestoneState.Pending) {
                refund += list[i].amount;
                list[i].state = MilestoneState.Cancelled;
            }
        }

        project.status = ProjectStatus.Cancelled;

        emit ProjectCancelled(projectId, refund);

        _sendEth(project.client, refund);
    }

    /// @notice Returns a project's parties, title and status.
    /// @param projectId The project's id.
    /// @return The project.
    function getProject(
        uint256 projectId
    ) external view projectExists(projectId) returns (Project memory) {
        return projects[projectId];
    }

    /// @notice Returns every milestone of a project, in order.
    /// @param projectId The project's id.
    /// @return The milestones, with amount, state and submission time.
    function getMilestones(
        uint256 projectId
    ) external view projectExists(projectId) returns (Milestone[] memory) {
        return milestones[projectId];
    }

    /// @dev Marks the project Completed once every milestone is Paid or Resolved. Called before the
    /// ETH is sent, so the status is final before any outside call.
    function _completeIfFinished(uint256 projectId) private {
        Milestone[] storage list = milestones[projectId];
        for (uint256 i = 0; i < list.length; i++) {
            MilestoneState state = list[i].state;
            if (
                state != MilestoneState.Paid && state != MilestoneState.Resolved
            ) {
                return;
            }
        }

        projects[projectId].status = ProjectStatus.Completed;

        emit ProjectCompleted(projectId);
    }

    /// @dev Sends ETH with a low-level call; if the receiver refuses it, reverts with TransferFailed,
    /// undoing every state change of the calling function.
    function _sendEth(address to, uint256 amount) private {
        (bool success, ) = to.call{value: amount}("");
        if (!success) revert TransferFailed();
    }
}
