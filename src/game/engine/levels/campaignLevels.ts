import { LevelDefinition } from "../../../types/game";
export { plat, hazard, sign, col, enemy } from "./campaignHelpers";
import { buildCampaignWorlds1to5 } from "./campaignLevelsA";
import { buildCampaignWorlds6to11 } from "./campaignLevelsB";
import { buildCampaignWorlds12to16 } from "./campaignLevelsC";

export function buildCampaignLevels(): LevelDefinition[] {
  return [
    ...buildCampaignWorlds1to5(),
    ...buildCampaignWorlds6to11(),
    ...buildCampaignWorlds12to16(),
  ];
}