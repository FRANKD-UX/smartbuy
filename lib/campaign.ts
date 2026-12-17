const evergreenCampaign = {
  title: "Big deals.",
  emphasis: "Bigger possibilities.",
  description: "Furniture, electronics and appliances for every room.",
  image: "assets/campaigns/hero-evergreen.webp",
  alt: "Illustrated showroom with a sofa, television and appliances",
  action: "Browse the deals",
  href: "/deals/",
};

type SeasonalCampaign = typeof evergreenCampaign & { startsOn: string; endsBefore: string };

// Use ISO calendar dates. A seasonal campaign is eligible through the day before endsBefore.
export const seasonalCampaigns: SeasonalCampaign[] = [];

export function getCampaign(date = new Date()) {
  const today = date.toISOString().slice(0, 10);
  return seasonalCampaigns.find(campaign => campaign.startsOn <= today && today < campaign.endsBefore) ?? evergreenCampaign;
}

export const campaignImages = [evergreenCampaign, ...seasonalCampaigns].map(campaign => campaign.image);

export const comboCampaigns = [
  { id: "l-shaped-couch-combo", title: "Living room combos", image: "assets/campaigns/living-room-combo.webp", alt: "Illustrated living room with a grey sectional and coffee table" },
  { id: "kitchen-appliance-combo", title: "Kitchen combos", image: "assets/campaigns/kitchen-combo.webp", alt: "Illustrated kitchen counter with cookware and small appliances" },
];
