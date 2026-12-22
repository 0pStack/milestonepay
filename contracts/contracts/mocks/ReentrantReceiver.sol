// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {MilestoneEscrow} from "../MilestoneEscrow.sol";

contract ReentrantReceiver {
    MilestoneEscrow private immutable escrow;
    uint256 private ownProjectId;

    constructor(MilestoneEscrow target) {
        escrow = target;
    }

    function createProject(
        address freelancer,
        address arbiter,
        uint256[] calldata amounts
    ) external payable {
        ownProjectId = escrow.createProject{value: msg.value}(
            "Reentrancy test",
            freelancer,
            arbiter,
            amounts
        );
    }

    function accept(uint256 projectId) external {
        escrow.acceptProject(projectId);
    }

    function submit(uint256 projectId, uint256 milestoneId) external {
        escrow.submitMilestone(projectId, milestoneId);
    }

    function claim(uint256 projectId, uint256 milestoneId) external {
        escrow.claimAfterTimeout(projectId, milestoneId);
    }

    function cancel(uint256 projectId) external {
        escrow.cancelProject(projectId);
    }

    receive() external payable {
        escrow.approveMilestone(ownProjectId, 0);
    }
}
