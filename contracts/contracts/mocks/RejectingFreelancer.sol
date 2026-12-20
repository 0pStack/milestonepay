// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {MilestoneEscrow} from "../MilestoneEscrow.sol";

contract RejectingFreelancer {
    function accept(MilestoneEscrow escrow, uint256 projectId) external {
        escrow.acceptProject(projectId);
    }

    function submit(
        MilestoneEscrow escrow,
        uint256 projectId,
        uint256 milestoneId
    ) external {
        escrow.submitMilestone(projectId, milestoneId);
    }

    function claim(
        MilestoneEscrow escrow,
        uint256 projectId,
        uint256 milestoneId
    ) external {
        escrow.claimAfterTimeout(projectId, milestoneId);
    }
}
