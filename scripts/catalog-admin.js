import {createCatalogService} from "./disease-runtime.js";
const seedResponse=await fetch("api/db.seed.json");const seedData=await seedResponse.json();const seed=Array.isArray(seedData.diseases)?seedData.diseases:[];
const service=await createCatalogService();
