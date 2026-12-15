import { describe, expect, it } from "vitest";
import {
  toKebab,
  toPascal,
  toCamel,
  parseArgs,
  type BandTone,
} from "../tools/gen-landing-section/cli";

describe("name helpers", () => {
  it("converts names", () => {
    expect(toKebab("Testimonial Section")).toBe("testimonial-section");
    expect(toKebab("faqItem")).toBe("faq-item");
    expect(toPascal("testimonial-section")).toBe("TestimonialSection");
    expect(toCamel("TestimonialSection")).toBe("testimonialSection");
  });
});

describe("parseArgs errors", () => {
  it("throws plain message when name missing (no double prefix)", () => {
    expect(() => parseArgs(["--dry-run"])).toThrow(/^Nama section wajib/);
  });

  it("throws plain message for invalid tone (no double prefix)", () => {
    expect(() => parseArgs(["hero", "--tone", "sepia"])).toThrow(
      /^Tone tidak valid: sepia/
    );
  });
});
