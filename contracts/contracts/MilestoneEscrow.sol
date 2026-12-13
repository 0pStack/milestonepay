// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

contract MilestoneEscrow {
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

    uint256 public projectCount;

    mapping(uint256 => Project) private projects;
    mapping(uint256 => Milestone[]) private milestones;

    error NotClient();
    error NotFreelancer();
    error NotArbiter();
    error InvalidProjectStatus();
    error InvalidMilestoneState();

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

    function createProject(
        string calldata title,
        address freelancer,
        address arbiter,
        uint256[] calldata amounts
    ) external payable returns (uint256 projectId) {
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
    }

    function getMilestones(
        uint256 projectId
    ) external view returns (Milestone[] memory) {
        return milestones[projectId];
    }
}
