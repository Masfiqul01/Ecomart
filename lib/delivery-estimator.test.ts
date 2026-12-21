import { describe, expect, it } from "vitest";
import {
  estimateDeliveryFee,
  FREE_DELIVERY_THRESHOLD,
  getZoneForDistrict,
} from "./delivery-estimator";

describe("getZoneForDistrict", () => {
  it("maps Dhaka to the inside-Dhaka zone", () => {
    expect(getZoneForDistrict("Dhaka").id).toBe("inside-dhaka");
  });

  it("maps Dhaka Division districts to the division zone", () => {
    expect(getZoneForDistrict("Gazipur").id).toBe("dhaka-division");
    expect(getZoneForDistrict("Narayanganj").id).toBe("dhaka-division");
  });

  it("maps other listed districts to nationwide", () => {
    expect(getZoneForDistrict("Khulna").id).toBe("nationwide");
    expect(getZoneForDistrict("Chattogram").id).toBe("nationwide");
  });

  it("is case and whitespace insensitive", () => {
    expect(getZoneForDistrict("  dhaka ").id).toBe("inside-dhaka");
  });

  it("defaults unknown districts to nationwide", () => {
    expect(getZoneForDistrict("Nowhere").id).toBe("nationwide");
    expect(getZoneForDistrict("").id).toBe("nationwide");
  });
});

describe("estimateDeliveryFee", () => {
  it("charges the zone fee below the free-delivery threshold", () => {
    const result = estimateDeliveryFee("Dhaka", 500);
    expect(result.fee).toBe(60);
    expect(result.isFree).toBe(false);
    expect(result.amountToFreeDelivery).toBe(FREE_DELIVERY_THRESHOLD - 500);
  });

  it("charges the nationwide fee for outside-Dhaka districts", () => {
    expect(estimateDeliveryFee("Sylhet", 100).fee).toBe(120);
  });

  it("makes delivery free at the threshold", () => {
    const result = estimateDeliveryFee("Khulna", FREE_DELIVERY_THRESHOLD);
    expect(result.fee).toBe(0);
    expect(result.isFree).toBe(true);
    expect(result.amountToFreeDelivery).toBe(0);
  });

  it("keeps delivery free above the threshold", () => {
    expect(estimateDeliveryFee("Dhaka", FREE_DELIVERY_THRESHOLD + 1).isFree).toBe(true);
  });

  it("treats invalid subtotals as zero", () => {
    const result = estimateDeliveryFee("Dhaka", Number.NaN);
    expect(result.fee).toBe(60);
    expect(result.amountToFreeDelivery).toBe(FREE_DELIVERY_THRESHOLD);
    expect(estimateDeliveryFee("Dhaka", -50).fee).toBe(60);
  });
});
