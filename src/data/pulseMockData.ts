export interface SampleLead {
    id: string;
    company: string;
    domain: string;
    contact: string;
    status: "Qualified" | "Contacted" | "New";
    score: number;
  }
  
  export const pulseMockData = {
    overview: {
      totalLeads: 1420,
      newLeads: 186,
      contacted: 642,
      qualified: 218,
    },
    reputation: {
      averageRating: 4.7,
      totalReviews: 412,
      positiveSentimentPct: 84,
      responseRatePct: 94,
      openAlerts: 2,
    },
    sampleLeads: [
      {
        id: "LD-1041",
        company: "Apex Logistics Group",
        domain: "apexfreight.io",
        contact: "Marcus Vance",
        status: "Qualified",
        score: 92,
      },
      {
        id: "LD-1042",
        company: "Vanguard MedTech",
        domain: "vanguardmed.com",
        contact: "Elena Rostova",
        status: "Contacted",
        score: 84,
      },
      {
        id: "LD-1043",
        company: "Summit Ridge Realty",
        domain: "summitridgelv.com",
        contact: "Devon Brooks",
        status: "New",
        score: 78,
      },
    ] satisfies SampleLead[],
  };