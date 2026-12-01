// src/repositories/prisma/vendor-profile.prisma.repository.ts
import type { UpdateVendorProfileRequestDto } from "../../dtos/vendor-profile.dto";
import type { IDbContext } from "../../types/db.context";
import type {
  IVendorProfileRepository,
  VendorProfileWithBanners,
} from "../interface/vendor-profile.repository.interface";

export class VendorProfilePrismaRepository implements IVendorProfileRepository {
  constructor(private readonly ctx: IDbContext) {}

  public async findByNodeId(nodeId: string): Promise<VendorProfileWithBanners | null> {
    return this.ctx.prisma.vendorProfile.findUnique({
      where: { nodeId },
      include: {
        banners: {
          orderBy: {
            sortOrder: "asc",
          },
        },
      },
    });
  }

  public async update(nodeId: string, data: UpdateVendorProfileRequestDto): Promise<void> {
    await this.ctx.prisma.$transaction(async (tx) => {
      const profile = await tx.vendorProfile.update({
        where: { nodeId },
        data: {
          brandName: data.brandName,
          description: data.description,
          brandImage: data.brandImage,
          phone: data.phone,
          email: data.email,
          address: data.address,
        },
      });

      // 橫幅整批取代，空陣列代表清空
      await tx.vendorBanner.deleteMany({
        where: {
          vendorProfileId: profile.id,
        },
      });

      if (data.banners.length > 0) {
        await tx.vendorBanner.createMany({
          data: data.banners.map((banner, index) => ({
            vendorProfileId: profile.id,
            imageUrl: banner.imageUrl,
            sortOrder: banner.sortOrder ?? index + 1,
          })),
        });
      }
    });
  }
}
