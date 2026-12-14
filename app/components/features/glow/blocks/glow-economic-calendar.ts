import { createElement } from "react";
import { block, type Block } from "~/builder/node";
import EconomicCalendarWidget from "../ui/glow-economic-calendar";

export function GlowEconomicCalendar() {
  return block(() => createElement("div", { className: "w-full rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-4 shadow-[0_2px_10px_rgba(40,28,29,0.03)]" }, /* @__PURE__ */ createElement(EconomicCalendarWidget)));
}