// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

contract MilestoneEscrow is ReentrancyGuardTransient {
    enum ProjectStatus {
        Created,
        Active,
        Completed,
        Cancelled
    }

    enum MilestoneState {
        Pending,
        Submitted,
        Paid,
        Disputed,
        Resolved,
        Cancelled
    }

    struct Milestone {
        uint256 amount;
        MilestoneState state;
        uint256 submittedAt;
    }

    struct Project {
        address client;
        address freelancer;
        address arbiter;
        string title;
        ProjectStatus status;
    }

    uint256 public constant REVIEW_PERIOD = 7 days;
    uint256 public constant MAX_MILESTONES = 10;
    uint256 public constant MAX_TITLE_LENGTH = 100;

    uint256 public projectCount;

    mapping(uint256 => Project) private projects;
    mapping(uint256 => Milestone[]) private milestones;

    error NotClient();
    error NotFreelancer();
    error NotArbiter();
    error InvalidProjectStatus();
    error InvalidMilestoneState();
    error ProjectNotFound();
    error ZeroAddress();
    error DuplicateAddress();
    error TitleTooLong();
    error InvalidMilestoneCount();
    error ZeroAmount();
    error IncorrectPayment();
    error MilestoneNotFound();
    error TransferFailed();
    error ReviewPeriodNotOver();
    error ReviewPeriodOver();
    error InvalidWinner();
    error MilestoneInReview();

    event ProjectCreated(
        uint256 projectId,
        address indexed client,
        address indexed freelancer,
        address indexed arbiter,
        uint256 totalAmount
    );
    event ProjectAccepted(uint256 indexed projectId);
    event ProjectCancelled(uint256 indexed projectId, uint256 refund);
    event ProjectCompleted(uint256 indexed projectId);

    event MilestoneSubmitted(
        uint256 indexed projectId,
        uint256 indexed milestoneId
    );

    event MilestonePaid(
        uint256 indexed projectId,
        uint256 indexed milestoneId,
        uint256 amount
    );

    event DisputeOpened(uint256 indexed projectId, uint256 indexed milestoneId);

    event DisputeResolved(
        uint256 indexed projectId,
        uint256 indexed milestoneId,
        address winner,
        uint256 amount
    );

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

    modifier milestoneExists(uint256 projectId, uint256 milestoneId) {
        if (milestoneId >= milestones[projectId].length) {
            revert MilestoneNotFound();
        }
        _;
    }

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

    function getProject(
        uint256 projectId
    ) external view projectExists(projectId) returns (Project memory) {
        return projects[projectId];
    }

    function getMilestones(
        uint256 projectId
    ) external view projectExists(projectId) returns (Milestone[] memory) {
        return milestones[projectId];
    }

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

    function _sendEth(address to, uint256 amount) private {
        (bool success, ) = to.call{value: amount}("");
        if (!success) revert TransferFailed();
    }
}
