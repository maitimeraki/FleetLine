import { Test, TestingModule } from '@nestjs/testing';
import { ApprovalController } from './approval.controller.js';
import { ApprovalService } from './approval.service.js';
import { ApprovalRecord } from './approval.types.js';
import { v4 as uuidv4 } from 'uuid';

describe('ApprovalController', () => {
  let controller: ApprovalController;
  let service: ApprovalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApprovalController],
      providers: [
        {
          provide: ApprovalService,
          useValue: {
            listPendingApprovals: jest.fn(),
            updateApprovalStatus: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ApprovalController>(ApprovalController);
    service = module.get<ApprovalService>(ApprovalService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('listApprovals', () => {
    it('should return paginated approvals', async () => {
      const workspaceId = uuidv4();
      const mockApprovals: ApprovalRecord[] = [
        {
          id: uuidv4(),
          workspaceId,
          runId: uuidv4(),
          status: 'requested',
          requestedBy: uuidv4(),
          decidedBy: null,
          decisionReason: null,
          expiresAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      jest.spyOn(service, 'listPendingApprovals').mockResolvedValue({
        approvals: mockApprovals,
        total: 1,
      });

      const result = await controller.listApprovals(workspaceId, '0', '20');

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('updateApprovalStatus', () => {
    it('should approve an approval', async () => {
      const workspaceId = uuidv4();
      const approvalId = uuidv4();
      const userId = uuidv4();
      const user = { sub: userId } as any;

      const mockUpdated: ApprovalRecord = {
        id: approvalId,
        workspaceId,
        runId: uuidv4(),
        status: 'approved',
        requestedBy: uuidv4(),
        decidedBy: userId,
        decisionReason: 'OK',
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(service, 'updateApprovalStatus').mockResolvedValue(mockUpdated);

      const result = await controller.updateApprovalStatus(
        workspaceId,
        approvalId,
        { status: 'approved', reason: 'OK' },
        user,
      );

      expect(result.success).toBe(true);
      expect(result.data.status).toBe('approved');
      expect(result.correlationId).toBeDefined();
    });
  });
});
