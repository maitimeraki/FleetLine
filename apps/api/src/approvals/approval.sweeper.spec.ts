import { Test, TestingModule } from '@nestjs/testing';
import { ApprovalSweeper } from './approval.sweeper.js';
import { ApprovalService } from './approval.service.js';


describe('ApprovalSweeper', () => {
  let sweeper: ApprovalSweeper;
  let service: ApprovalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApprovalSweeper,
        {
          provide: ApprovalService,
          useValue: {
            expireStaleApprovals: jest.fn().mockResolvedValue(5),
          },
        },
      ],
    }).compile();

    sweeper = module.get<ApprovalSweeper>(ApprovalSweeper);
    service = module.get<ApprovalService>(ApprovalService);
  });

  it('should be defined', () => {
    expect(sweeper).toBeDefined();
  });

  describe('expireStaleApprovals', () => {
    it('should call approval service expireStaleApprovals', async () => {
      await sweeper.expireStaleApprovals();
      expect(service.expireStaleApprovals).toHaveBeenCalledWith(86400000);
    });

    it('should handle errors gracefully', async () => {
      jest.spyOn(service, 'expireStaleApprovals').mockRejectedValue(new Error('Database error'));

      await expect(sweeper.expireStaleApprovals()).resolves.not.toThrow();
    });
  });
});
