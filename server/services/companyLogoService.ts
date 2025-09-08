import { db } from "../db";
import { companyLogos } from "@shared/schema";
import { eq } from "drizzle-orm";

interface LogoSearchResult {
  url: string;
  thumbnailUrl?: string;
  source: string;
  confidence: number;
  metadata?: any;
}

interface LogoSearchOptions {
  forceRefresh?: boolean; // Skip cache
  maxResults?: number;
}

export class CompanyLogoService {
  // Expanded company database - A-SAFE customer focused
  private knownLogos: Record<string, string> = {
    // LOGISTICS & SHIPPING COMPANIES
    'dhl': 'https://logowik.com/content/uploads/images/dhl-express5635.jpg',
    'deutschepost': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/DHL_Logo.svg/2560px-DHL_Logo.svg.png',
    'fedex': 'https://logowik.com/content/uploads/images/fedex8650.jpg',
    'federalexpress': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/FedEx_Corporation_-_2016_Logo.svg/2560px-FedEx_Corporation_-_2016_Logo.svg.png',
    'ups': 'https://logowik.com/content/uploads/images/ups-united-parcel-service6254.jpg',
    'unitedparcelservice': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/United_Parcel_Service_logo_2014.svg/2560px-United_Parcel_Service_logo_2014.svg.png',
    'aramex': 'https://logowik.com/content/uploads/images/aramex6848.jpg',
    'maersk': 'https://logowik.com/content/uploads/images/maersk5529.jpg',
    'kuehnenagel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Kuehne_%2B_Nagel_logo.svg/2560px-Kuehne_%2B_Nagel_logo.svg.png',
    'kuehne': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Kuehne_%2B_Nagel_logo.svg/2560px-Kuehne_%2B_Nagel_logo.svg.png',
    'nagel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Kuehne_%2B_Nagel_logo.svg/2560px-Kuehne_%2B_Nagel_logo.svg.png',
    'dbschenker': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/DB_Schenker_logo.svg/2560px-DB_Schenker_logo.svg.png',
    'schenker': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/DB_Schenker_logo.svg/2560px-DB_Schenker_logo.svg.png',
    'xpo': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/XPO_Logistics_logo.svg/2560px-XPO_Logistics_logo.svg.png',
    'xpologistics': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/XPO_Logistics_logo.svg/2560px-XPO_Logistics_logo.svg.png',
    'dsv': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/DSV_logo.svg/2560px-DSV_logo.svg.png',
    'geodis': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Geodis_logo.svg/2560px-Geodis_logo.svg.png',
    'ryder': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Ryder_System_logo.svg/2560px-Ryder_System_logo.svg.png',
    'penske': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Penske_Corporation_logo.svg/2560px-Penske_Corporation_logo.svg.png',
    'tnttransport': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/TNT-Express-Logo.svg/2560px-TNT-Express-Logo.svg.png',
    'tnt': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/TNT-Express-Logo.svg/2560px-TNT-Express-Logo.svg.png',
    
    // AIRLINES & AIRPORTS
    'emirates': 'https://logowik.com/content/uploads/images/emirates9689.jpg',
    'emiratesairlines': 'https://logowik.com/content/uploads/images/emirates9689.jpg',
    'emiratesairline': 'https://logowik.com/content/uploads/images/emirates9689.jpg',
    'etihad': 'https://logowik.com/content/uploads/images/etihad-airways9636.jpg',
    'etihadairways': 'https://logowik.com/content/uploads/images/etihad-airways9636.jpg',
    'dnata': 'https://logo.clearbit.com/dnata.com',
    'dnatatravel': 'https://logo.clearbit.com/dnata.com',
    'dnatacatering': 'https://logo.clearbit.com/dnata.com',
    'dnatalogistics': 'https://logo.clearbit.com/dnata.com',
    'dnata logistics': 'https://logo.clearbit.com/dnata.com',
    'qatarairways': 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9b/Qatar_Airways_Logo.svg/2560px-Qatar_Airways_Logo.svg.png',
    'qatar': 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9b/Qatar_Airways_Logo.svg/2560px-Qatar_Airways_Logo.svg.png',
    'singaporeairlines': 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6b/Singapore_Airlines_Logo_2.svg/2560px-Singapore_Airlines_Logo_2.svg.png',
    'singapore': 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6b/Singapore_Airlines_Logo_2.svg/2560px-Singapore_Airlines_Logo_2.svg.png',
    'sia': 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6b/Singapore_Airlines_Logo_2.svg/2560px-Singapore_Airlines_Logo_2.svg.png',
    'lufthansa': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Lufthansa_Logo_2018.svg/2560px-Lufthansa_Logo_2018.svg.png',
    'britishairways': 'https://upload.wikimedia.org/wikipedia/en/thumb/4/42/British_Airways_Logo.svg/2560px-British_Airways_Logo.svg.png',
    'ba': 'https://upload.wikimedia.org/wikipedia/en/thumb/4/42/British_Airways_Logo.svg/2560px-British_Airways_Logo.svg.png',
    'airfrance': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Air_France_Logo.svg/2560px-Air_France_Logo.svg.png',
    'klm': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/KLM_logo.svg/2560px-KLM_logo.svg.png',
    'delta': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Delta_logo_2007.svg/2560px-Delta_logo_2007.svg.png',
    'deltaairlines': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Delta_logo_2007.svg/2560px-Delta_logo_2007.svg.png',
    'american': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/American_Airlines_logo_2013.svg/2560px-American_Airlines_logo_2013.svg.png',
    'americanairlines': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/American_Airlines_logo_2013.svg/2560px-American_Airlines_logo_2013.svg.png',
    'aa': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/American_Airlines_logo_2013.svg/2560px-American_Airlines_logo_2013.svg.png',
    'united': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/2560px-United_Airlines_Logo.svg.png',
    'unitedairlines': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/2560px-United_Airlines_Logo.svg.png',
    'ua': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/2560px-United_Airlines_Logo.svg.png',
    'southwest': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Southwest_Airlines_logo_2014.svg/2560px-Southwest_Airlines_logo_2014.svg.png',
    'jetblue': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/JetBlue_Airways_Logo.svg/2560px-JetBlue_Airways_Logo.svg.png',
    'ryanair': 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d2/Ryanair_logo_2013.svg/2560px-Ryanair_logo_2013.svg.png',
    'easyjet': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/EasyJet_logo.svg/2560px-EasyJet_logo.svg.png',
    
    // FOOD & BEVERAGE MANUFACTURERS
    'nestle': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Nestl%C3%A9_logo.svg/2560px-Nestl%C3%A9_logo.svg.png',
    'unilever': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Unilever.svg/2560px-Unilever.svg.png',
    'pepsico': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Pepsi_logo_2014.svg/2560px-Pepsi_logo_2014.svg.png',
    'pepsi': 'https://www.pepsi.com/en-us/uploads/images/social-share.jpg?mtime=20180110134930',
    'pepsico': 'https://www.pepsico.com/images/default-source/default-album/pepsico-logo.png',
    'cocacola': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
    'coke': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
    'coca': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
    'cola': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
    'kraftheinz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Kraft_Heinz_logo.svg/2560px-Kraft_Heinz_logo.svg.png',
    'kraft': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Kraft_Heinz_logo.svg/2560px-Kraft_Heinz_logo.svg.png',
    'heinz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Kraft_Heinz_logo.svg/2560px-Kraft_Heinz_logo.svg.png',
    'generalmills': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/General_Mills_logo.svg/2560px-General_Mills_logo.svg.png',
    'kelloggs': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kellogg%27s_logo.svg/2560px-Kellogg%27s_logo.svg.png',
    'kellogg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kellogg%27s_logo.svg/2560px-Kellogg%27s_logo.svg.png',
    'mondelez': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Mondelez_international_2012_logo.svg/2560px-Mondelez_international_2012_logo.svg.png',
    'danone': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Danone_logo_2017.svg/2560px-Danone_logo_2017.svg.png',
    'mars': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Mars_Inc_logo.svg/2560px-Mars_Inc_logo.svg.png',
    'ferrero': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Ferrero_logo.svg/2560px-Ferrero_logo.svg.png',
    'tyson': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Tyson_Foods_logo.svg/2560px-Tyson_Foods_logo.svg.png',
    'tysonfoods': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Tyson_Foods_logo.svg/2560px-Tyson_Foods_logo.svg.png',
    'jbs': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/JBS_logo.svg/2560px-JBS_logo.svg.png',
    'cargill': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Cargill_logo.svg/2560px-Cargill_logo.svg.png',
    'mcdonalds': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/McDonald%27s_Golden_Arches.svg/2560px-McDonald%27s_Golden_Arches.svg.png',
    'starbucks': 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/2560px-Starbucks_Corporation_Logo_2011.svg.png',
    'subway': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Subway_2016_logo.svg/2560px-Subway_2016_logo.svg.png',
    'burgerking': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Burger_King_logo_%281999%29.svg/2560px-Burger_King_logo_%281999%29.svg.png',
    'kfc': 'https://upload.wikimedia.org/wikipedia/en/thumb/b/bf/KFC_logo.svg/2560px-KFC_logo.svg.png',
    'pizzahut': 'https://upload.wikimedia.org/wikipedia/sco/thumb/d/d2/Pizza_Hut_logo.svg/2560px-Pizza_Hut_logo.svg.png',
    'dominos': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Dominos_pizza_logo.svg/2560px-Dominos_pizza_logo.svg.png',
    
    // MIDDLE EASTERN & UAE COMPANIES
    'emaar': 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f9/Emaar_Properties_logo.svg/2560px-Emaar_Properties_logo.svg.png',
    'emaarproperties': 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f9/Emaar_Properties_logo.svg/2560px-Emaar_Properties_logo.svg.png',
    'majid': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Majid_Al_Futtaim_logo.svg/2560px-Majid_Al_Futtaim_logo.svg.png',
    'majidalfuttaim': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Majid_Al_Futtaim_logo.svg/2560px-Majid_Al_Futtaim_logo.svg.png',
    'maf': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Majid_Al_Futtaim_logo.svg/2560px-Majid_Al_Futtaim_logo.svg.png',
    'carrefour': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Carrefour_logo.svg/2560px-Carrefour_logo.svg.png',
    'carrefouruae': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Carrefour_logo.svg/2560px-Carrefour_logo.svg.png',
    'lulu': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/LuLu_Hypermarket_Logo.svg/2560px-LuLu_Hypermarket_Logo.svg.png',
    'luluhypermarket': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/LuLu_Hypermarket_Logo.svg/2560px-LuLu_Hypermarket_Logo.svg.png',
    'lulugroup': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/LuLu_Hypermarket_Logo.svg/2560px-LuLu_Hypermarket_Logo.svg.png',
    'almarai': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Almarai_logo.svg/2560px-Almarai_logo.svg.png',
    'sabic': 'https://logowik.com/content/uploads/images/sabic3258.jpg',
    'aramco': 'https://logowik.com/content/uploads/images/saudi-aramco6942.jpg',
    'saudiaramco': 'https://logowik.com/content/uploads/images/saudi-aramco6942.jpg',
    'saudi aramco': 'https://logowik.com/content/uploads/images/saudi-aramco6942.jpg',
    'adnoc': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/ADNOC_logo.svg/2560px-ADNOC_logo.svg.png',
    'adnocdistribution': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e3/ADNOC_Distribution_logo.svg/2560px-ADNOC_Distribution_logo.svg.png',
    'ega': 'https://logo.clearbit.com/ega.ae',
    'emiratesglobalaluminium': 'https://logo.clearbit.com/ega.ae',
    'emirates global aluminium': 'https://logo.clearbit.com/ega.ae',
    'dubaialuminium': 'https://logo.clearbit.com/ega.ae',
    'emal': 'https://logo.clearbit.com/ega.ae',
    'dubaicustoms': 'https://upload.wikimedia.org/wikipedia/en/thumb/7/7f/Dubai_Customs_logo.svg/2560px-Dubai_Customs_logo.svg.png',
    'customs': 'https://upload.wikimedia.org/wikipedia/en/thumb/7/7f/Dubai_Customs_logo.svg/2560px-Dubai_Customs_logo.svg.png',
    'dpworld': 'https://logowik.com/content/uploads/images/dp-world6666.jpg',
    'dp world': 'https://logowik.com/content/uploads/images/dp-world6666.jpg',
    'kanoo': 'https://pbs.twimg.com/profile_images/1433360896426909696/iH6BsDQn_400x400.jpg',
    'kanoogroup': 'https://pbs.twimg.com/profile_images/1433360896426909696/iH6BsDQn_400x400.jpg',
    'kanoo group': 'https://pbs.twimg.com/profile_images/1433360896426909696/iH6BsDQn_400x400.jpg',
    'kanoo logistics': 'https://pbs.twimg.com/profile_images/1433360896426909696/iH6BsDQn_400x400.jpg',
    'kanoologistics': 'https://pbs.twimg.com/profile_images/1433360896426909696/iH6BsDQn_400x400.jpg',
    'gac': 'https://www.gac.com/globalassets/images/gac-logo.svg',
    'gacgroup': 'https://www.gac.com/globalassets/images/gac-logo.svg',
    'gac group': 'https://www.gac.com/globalassets/images/gac-logo.svg',
    'gulftainer': 'https://www.gulftainer.com/wp-content/uploads/2020/06/gulftainer-logo.svg',
    'gulf tainer': 'https://www.gulftainer.com/wp-content/uploads/2020/06/gulftainer-logo.svg',
    'almajdouie': 'https://www.almajdouie.com/images/logo.png',
    'al majdouie': 'https://www.almajdouie.com/images/logo.png',
    'almajdouie logistics': 'https://www.almajdouie.com/images/logo.png',
    'jafza': 'https://upload.wikimedia.org/wikipedia/en/5/5a/Jebel_Ali_Free_Zone_logo.png',
    'jebelali': 'https://upload.wikimedia.org/wikipedia/en/5/5a/Jebel_Ali_Free_Zone_logo.png',
    'dewa': 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d7/Dubai_Electricity_and_Water_Authority_logo.svg/2560px-Dubai_Electricity_and_Water_Authority_logo.svg.png',
    'rta': 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f6/Roads_and_Transport_Authority_logo.svg/2560px-Roads_and_Transport_Authority_logo.svg.png',
    'rtadubai': 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f6/Roads_and_Transport_Authority_logo.svg/2560px-Roads_and_Transport_Authority_logo.svg.png',
    'flydubai': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Flydubai_logo.svg/2560px-Flydubai_logo.svg.png',
    'airarabia': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Air_Arabia_logo.svg/2560px-Air_Arabia_logo.svg.png',
    'talabat': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Talabat_logo.svg/2560px-Talabat_logo.svg.png',
    'deliveroo': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Deliveroo_logo.svg/2560px-Deliveroo_logo.svg.png',
    'zomato': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Zomato_logo.svg/2560px-Zomato_logo.svg.png',
    'namshi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Namshi_Logo.svg/2560px-Namshi_Logo.svg.png',
    'dubizzle': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Dubizzle_logo.svg/2560px-Dubizzle_logo.svg.png',
    'bayut': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Bayut_logo.svg/2560px-Bayut_logo.svg.png',
    'propertyfinder': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Property_Finder_logo.svg/2560px-Property_Finder_logo.svg.png',
    
    // Additional Maersk variants
    'maerskline': 'https://logowik.com/content/uploads/images/maersk5529.jpg',
    'maersk line': 'https://logowik.com/content/uploads/images/maersk5529.jpg',
    
    // Additional industrial companies
    'stc': 'https://logowik.com/content/uploads/images/saudi-telecom-company-stc2024.jpg',
    'saudistc': 'https://logowik.com/content/uploads/images/saudi-telecom-company-stc2024.jpg',
    'mobily': 'https://logowik.com/content/uploads/images/mobily5342.jpg',
    'zain': 'https://logowik.com/content/uploads/images/zain7332.jpg',
    'du': 'https://logowik.com/content/uploads/images/du-telecom9868.jpg',
    'ducommunications': 'https://logowik.com/content/uploads/images/du-telecom9868.jpg',
    'masdar': 'https://cdn.worldvectorlogo.com/logos/masdar.svg',
    'mubadala': 'https://logowik.com/content/uploads/images/mubadala-investment-company4745.jpg',
    'taqa': 'https://logowik.com/content/uploads/images/abu-dhabi-national-energy-company-taqa2353.jpg',
    'dewa': 'https://logowik.com/content/uploads/images/dubai-electricity-and-water-authority-dewa1838.jpg',
    'sewa': 'https://upload.wikimedia.org/wikipedia/en/9/94/Sewa-logo.jpg',
    'fewa': 'https://upload.wikimedia.org/wikipedia/en/thumb/0/0f/Federal_Electricity_and_Water_Authority_logo.svg/1200px-Federal_Electricity_and_Water_Authority_logo.svg.png',
    
    // ADDITIONAL MIDDLE EAST LOGISTICS & INDUSTRIAL
    'agility': 'https://media.licdn.com/dms/image/v2/C4E0BAQEOoyMDy-75nA/company-logo_200_200/company-logo_200_200/0/1630599723948/agilitylogistics_logo?e=1765497600&v=beta&t=2lWiVzGKhQaJZdJvQ_j5h3hCOzQkKFejGHoLZRVX6gU',
    'agilitylogistics': 'https://media.licdn.com/dms/image/v2/C4E0BAQEOoyMDy-75nA/company-logo_200_200/company-logo_200_200/0/1630599723948/agilitylogistics_logo?e=1765497600&v=beta&t=2lWiVzGKhQaJZdJvQ_j5h3hCOzQkKFejGHoLZRVX6gU',
    'rsc': 'https://www.rsc.ae/wp-content/uploads/2021/03/RSC-Logo.png',
    'rsclogistics': 'https://www.rsc.ae/wp-content/uploads/2021/03/RSC-Logo.png',
    'barloworld': 'https://www.barloworld.com/wp-content/uploads/2021/03/Barloworld-Logo.svg',
    'barloworldlogistics': 'https://www.barloworld.com/wp-content/uploads/2021/03/Barloworld-Logo.svg',
    'tristar': 'https://media.licdn.com/dms/image/v2/C4D0BAQFiDlU_BWCY3Q/company-logo_200_200/company-logo_200_200/0/1631346839866?e=1765497600&v=beta&t=F8v_mRyMQnZzBB6eXCsJKQ8OMYQezJQcQwJFKj5H8p0',
    'tristargroup': 'https://media.licdn.com/dms/image/v2/C4D0BAQFiDlU_BWCY3Q/company-logo_200_200/company-logo_200_200/0/1631346839866?e=1765497600&v=beta&t=F8v_mRyMQnZzBB6eXCsJKQ8OMYQezJQcQwJFKj5H8p0',
    'tristar group': 'https://media.licdn.com/dms/image/v2/C4D0BAQFiDlU_BWCY3Q/company-logo_200_200/company-logo_200_200/0/1631346839866?e=1765497600&v=beta&t=F8v_mRyMQnZzBB6eXCsJKQ8OMYQezJQcQwJFKj5H8p0',
    'transguard': 'https://www.transguardgroup.com/wp-content/uploads/2021/01/transguard-logo.svg',
    'transguardgroup': 'https://www.transguardgroup.com/wp-content/uploads/2021/01/transguard-logo.svg',
    'transguard group': 'https://www.transguardgroup.com/wp-content/uploads/2021/01/transguard-logo.svg',
    'dutco': 'https://www.dutco.com/wp-content/uploads/2020/04/dutco-logo.png',
    'dutcogroup': 'https://www.dutco.com/wp-content/uploads/2020/04/dutco-logo.png',
    'dutco group': 'https://www.dutco.com/wp-content/uploads/2020/04/dutco-logo.png',
    
    // E-COMMERCE & RETAIL
    'amazon': 'https://m.media-amazon.com/images/G/01/gc/designs/livepreview/amazon_dkblue_noto_email_v2016_us-main._CB468775337_.png',
    'alibaba': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Alibaba-Group-Logo.svg/2560px-Alibaba-Group-Logo.svg.png',
    'walmart': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Walmart_logo.svg/2560px-Walmart_logo.svg.png',
    'target': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Target_Corporation_logo.svg/2560px-Target_Corporation_logo.svg.png',
    'costco': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Costco_Wholesale_logo_2010-10-26.svg/2560px-Costco_Wholesale_logo_2010-10-26.svg.png',
    'homedepot': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/TheHomeDepot.svg/2560px-TheHomeDepot.svg.png',
    'lowes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Logo_of_Lowe%27s.svg/2560px-Logo_of_Lowe%27s.svg.png',
    'ebay': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/EBay_logo.svg/2560px-EBay_logo.svg.png',
    'shopify': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Shopify_logo_2018.svg/2560px-Shopify_logo_2018.svg.png',
    'wayfair': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Wayfair_logo_with_tagline.svg/2560px-Wayfair_logo_with_tagline.svg.png',
    'zalando': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Zalando_logo.svg/2560px-Zalando_logo.svg.png',
    'otto': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Otto_GmbH_logo.svg/2560px-Otto_GmbH_logo.svg.png',
    'noon': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Noon_logo.svg/2560px-Noon_logo.svg.png',
    'souq': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Souq_logo.svg/2560px-Souq_logo.svg.png',
    
    // TECHNOLOGY & ELECTRONICS MANUFACTURERS
    'apple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/2560px-Apple_logo_black.svg.png',
    'samsung': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/2560px-Samsung_Logo.svg.png',
    'microsoft': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Microsoft_logo_%282012%29.svg/2560px-Microsoft_logo_%282012%29.svg.png',
    'google': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/2560px-Google_2015_logo.svg.png',
    'intel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Intel_logo_%282006-2020%29.svg/2560px-Intel_logo_%282006-2020%29.svg.png',
    'ibm': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/IBM_logo.svg/2560px-IBM_logo.svg.png',
    'dell': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Dell_Logo.svg/2560px-Dell_Logo.svg.png',
    'hp': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/HP_logo_2012.svg/2560px-HP_logo_2012.svg.png',
    'lenovo': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Lenovo_logo_2015.svg/2560px-Lenovo_logo_2015.svg.png',
    'sony': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Sony_logo.svg/2560px-Sony_logo.svg.png',
    'lg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/LG_symbol.svg/2560px-LG_symbol.svg.png',
    'panasonic': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Panasonic_logo_%28Blue%29.svg/2560px-Panasonic_logo_%28Blue%29.svg.png',
    'siemens': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Siemens-logo.svg/2560px-Siemens-logo.svg.png',
    'bosch': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Robert_Bosch_Logo_2019.svg/2560px-Robert_Bosch_Logo_2019.svg.png',
    'philips': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Philips_logo_new.svg/2560px-Philips_logo_new.svg.png',
    
    // AUTOMOTIVE MANUFACTURERS
    'toyota': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Toyota_carlogo.svg/2560px-Toyota_carlogo.svg.png',
    'volkswagen': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/2560px-Volkswagen_logo_2019.svg.png',
    'vw': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/2560px-Volkswagen_logo_2019.svg.png',
    'ford': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Ford_logo_flat.svg/2560px-Ford_logo_flat.svg.png',
    'bmw': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/BMW.svg/2560px-BMW.svg.png',
    'mercedes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Logo.svg/2560px-Mercedes-Logo.svg.png',
    'mercedesbenz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Logo.svg/2560px-Mercedes-Logo.svg.png',
    'audi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Audi-Logo_2016.svg/2560px-Audi-Logo_2016.svg.png',
    'nissan': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Nissan_logo_2020.svg/2560px-Nissan_logo_2020.svg.png',
    'honda': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Honda_logo.svg/2560px-Honda_logo.svg.png',
    'hyundai': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Hyundai_Motor_Company_logo.svg/2560px-Hyundai_Motor_Company_logo.svg.png',
    'gm': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/General_Motors_logo_%282021%29.svg/2560px-General_Motors_logo_%282021%29.svg.png',
    'generalmotors': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/General_Motors_logo_%282021%29.svg/2560px-General_Motors_logo_%282021%29.svg.png',
    'chevrolet': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Chevrolet-logo.png/2560px-Chevrolet-logo.png',
    'tesla': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Tesla_Motors.svg/2560px-Tesla_Motors.svg.png',
    
    // PHARMACEUTICAL & HEALTHCARE
    'pfizer': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Pfizer_%282021%29.svg/2560px-Pfizer_%282021%29.svg.png',
    'johnson': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Johnson_and_Johnson_Logo.svg/2560px-Johnson_and_Johnson_Logo.svg.png',
    'johnsonandjohnson': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Johnson_and_Johnson_Logo.svg/2560px-Johnson_and_Johnson_Logo.svg.png',
    'jnj': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Johnson_and_Johnson_Logo.svg/2560px-Johnson_and_Johnson_Logo.svg.png',
    'novartis': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Novartis-Logo.svg/2560px-Novartis-Logo.svg.png',
    'roche': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Hoffmann-La_Roche_logo.svg/2560px-Hoffmann-La_Roche_logo.svg.png',
    'bayer': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Logo_Bayer.svg/2560px-Logo_Bayer.svg.png',
    'merck': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Merck_%26_Co.svg/2560px-Merck_%26_Co.svg.png',
    'gsk': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/GSK_logo_2022.svg/2560px-GSK_logo_2022.svg.png',
    'astrazeneca': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/AstraZeneca_logo.svg/2560px-AstraZeneca_logo.svg.png',
    'sanofi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Sanofi_logo.svg/2560px-Sanofi_logo.svg.png',
    'abbvie': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/AbbVie_logo.svg/2560px-AbbVie_logo.svg.png',
    
    // CONSTRUCTION & INDUSTRIAL
    'alec': 'https://www.alec.ae/themes/custom/alec/logo.svg',
    'asgc': 'https://upload.wikimedia.org/wikipedia/commons/7/7f/ASGC_Logo.png',
    'arabtec': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Arabtec_logo.svg/2560px-Arabtec_logo.svg.png',
    'besix': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/BESIX_logo.svg/2560px-BESIX_logo.svg.png',
    'sixconstruct': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/BESIX_logo.svg/2560px-BESIX_logo.svg.png',
    'acc': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/ACC_Limited_Logo.svg/2560px-ACC_Limited_Logo.svg.png',
    'larsentoubro': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Larsen_%26_Toubro_logo.svg/2560px-Larsen_%26_Toubro_logo.svg.png',
    'l&t': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Larsen_%26_Toubro_logo.svg/2560px-Larsen_%26_Toubro_logo.svg.png',
    'habtoor': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Al_Habtoor_Group_logo.svg/2560px-Al_Habtoor_Group_logo.svg.png',
    'alhabtoor': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Al_Habtoor_Group_logo.svg/2560px-Al_Habtoor_Group_logo.svg.png',
    'nakheel': 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fd/Nakheel_logo.svg/2560px-Nakheel_logo.svg.png',
    'damac': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/DAMAC_Properties_logo.svg/2560px-DAMAC_Properties_logo.svg.png',
    'damacproperties': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/DAMAC_Properties_logo.svg/2560px-DAMAC_Properties_logo.svg.png',
  };

  // Search for company logo using web search
  async searchCompanyLogo(
    companyName: string,
    options: LogoSearchOptions = {}
  ): Promise<LogoSearchResult | null> {
    try {
      // Normalize company name for consistency
      const normalizedName = this.normalizeCompanyName(companyName);
      
      // Check cache first unless forceRefresh is true
      if (!options.forceRefresh) {
        const cached = await this.getCachedLogo(normalizedName);
        if (cached) {
          // Update last used timestamp
          await db.update(companyLogos)
            .set({ lastUsed: new Date() })
            .where(eq(companyLogos.companyName, normalizedName));
          
          return {
            url: cached.logoUrl,
            thumbnailUrl: cached.thumbnailUrl || undefined,
            source: cached.source || 'cache',
            confidence: cached.confidenceScore || 0.8,
            metadata: cached.metadata
          };
        }
      }
      
      // Perform web search for logo
      const searchResult = await this.performLogoSearch(normalizedName);
      
      if (searchResult) {
        // Cache the result
        await this.cacheLogo(normalizedName, searchResult);
      }
      
      return searchResult;
    } catch (error) {
      console.error('Error searching for company logo:', error);
      return null;
    }
  }
  
  // Perform the actual web search for logo
  private async performLogoSearch(companyName: string): Promise<LogoSearchResult | null> {
    try {
      // Generate variations of the company name for better matching
      const variations = this.generateNameVariations(companyName);
      
      // First check our known database with all variations
      for (const variation of variations) {
        const knownLogo = this.findInKnownDatabase(variation);
        if (knownLogo) {
          // Skip validation for known database entries - trust them
          // Return the original URL directly - the client will handle display
          return {
            url: knownLogo.url,
            thumbnailUrl: knownLogo.url,
            source: 'known_database',
            confidence: knownLogo.confidence
          };
        }
      }
      
      // Try Clearbit API with validation for unknown companies
      for (const variation of variations) {
        const cleanName = variation.replace(/[^a-z0-9]/gi, '').toLowerCase();
        if (cleanName.length < 2) continue;
        
        const clearbitUrls = [
          `https://logo.clearbit.com/${cleanName}.com`,
          `https://logo.clearbit.com/${cleanName}.ae`,
          `https://logo.clearbit.com/${cleanName}.net`,
          `https://logo.clearbit.com/${cleanName}.co`,
          `https://logo.clearbit.com/${cleanName}.io`,
          `https://logo.clearbit.com/${cleanName}.org`
        ];
        
        for (const url of clearbitUrls) {
          const isValid = await this.validateLogoUrl(url);
          if (isValid) {
            // Return the original URL directly
            return {
              url: url,
              thumbnailUrl: url,
              source: 'clearbit',
              confidence: 0.7
            };
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error in logo search:', error);
      return null;
    }
  }
  
  // Generate name variations for fuzzy matching
  private generateNameVariations(companyName: string): string[] {
    const variations = new Set<string>();
    
    // Original name
    const normalized = companyName.toLowerCase().trim();
    variations.add(normalized);
    
    // Remove common suffixes
    const suffixes = [
      ' inc', ' corp', ' corporation', ' company', ' co', ' ltd', ' limited', 
      ' llc', ' group', ' holdings', ' international', ' global', ' airlines', 
      ' airways', ' foods', ' motors', ' systems', ' technologies', ' tech',
      ' logistics', ' transport', ' shipping', ' express', ' cargo'
    ];
    
    let baseName = normalized;
    for (const suffix of suffixes) {
      if (baseName.endsWith(suffix)) {
        baseName = baseName.slice(0, -suffix.length).trim();
        variations.add(baseName);
      }
    }
    
    // Remove spaces and special characters
    variations.add(normalized.replace(/[^a-z0-9]/g, ''));
    variations.add(normalized.replace(/\s+/g, ''));
    variations.add(normalized.replace(/\s+/g, '-'));
    variations.add(normalized.replace(/[^a-z0-9]/g, '').toLowerCase());
    
    // Handle common abbreviations and aliases
    const aliases: Record<string, string[]> = {
      'cocacola': ['coke', 'coca cola', 'coca', 'cola'],
      'coca cola': ['cocacola', 'coke', 'coca', 'cola'],
      'coke': ['cocacola', 'coca cola', 'coca', 'cola'],
      'dnata': ['dnatatravel', 'dnatacatering', 'dnata travel', 'dnata catering', 'dnatalogistics', 'dnata logistics'],
      'dnata travel': ['dnata', 'dnatatravel'],
      'dnata catering': ['dnata', 'dnatacatering'],
      'dnata logistics': ['dnata', 'dnatalogistics'],
      'ega': ['emiratesglobalaluminium', 'emirates global aluminium', 'dubaialuminium', 'emal'],
      'emirates global aluminium': ['ega', 'emiratesglobalaluminium'],
      'majid al futtaim': ['maf', 'majidalfuttaim', 'majid'],
      'maf': ['majid al futtaim', 'majidalfuttaim'],
      'lulu hypermarket': ['lulu', 'lulugroup', 'luluhypermarket'],
      'lulu': ['lulu hypermarket', 'lulugroup', 'luluhypermarket'],
      'pepsico': ['pepsi'],
      'pepsi': ['pepsico'],
      'federal express': ['fedex'],
      'fedex': ['federal express', 'federalexpress'],
      'united parcel service': ['ups'],
      'ups': ['united parcel service', 'unitedparcelservice'],
      'deutsche post': ['dhl'],
      'dhl': ['deutsche post', 'deutschepost'],
      'british airways': ['ba', 'britishairways'],
      'ba': ['british airways', 'britishairways'],
      'american airlines': ['aa', 'americanairlines', 'american'],
      'aa': ['american airlines', 'americanairlines'],
      'united airlines': ['ua', 'unitedairlines', 'united'],
      'ua': ['united airlines', 'unitedairlines'],
      'singapore airlines': ['sia', 'singaporeairlines', 'singapore'],
      'sia': ['singapore airlines', 'singaporeairlines'],
      'johnson and johnson': ['jnj', 'johnsonandjohnson', 'johnson'],
      'jnj': ['johnson and johnson', 'johnsonandjohnson'],
      'procter and gamble': ['pg', 'p&g', 'procterandgamble'],
      'pg': ['procter and gamble', 'procterandgamble'],
      'volkswagen': ['vw'],
      'vw': ['volkswagen'],
      'general motors': ['gm', 'generalmotors'],
      'gm': ['general motors', 'generalmotors'],
      'mercedes benz': ['mercedes', 'mercedesbenz'],
      'mercedes': ['mercedes benz', 'mercedesbenz']
    };
    
    // Add all possible aliases
    for (const [key, values] of Object.entries(aliases)) {
      if (normalized.includes(key) || values.some(v => normalized.includes(v))) {
        variations.add(key);
        values.forEach(v => variations.add(v));
      }
    }
    
    return Array.from(variations);
  }
  
  // Find logo in known database with fuzzy matching
  private findInKnownDatabase(searchName: string): { url: string, confidence: number } | null {
    // Normalize search name for matching
    const normalized = searchName.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    // First check exact match
    if (this.knownLogos[normalized]) {
      return { url: this.knownLogos[normalized], confidence: 1.0 };
    }
    
    // Check for partial matches with confidence scoring
    let bestMatch: { url: string, confidence: number } | null = null;
    let bestScore = 0;
    
    for (const [key, url] of Object.entries(this.knownLogos)) {
      const keyNormalized = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      // Exact match after normalization
      if (keyNormalized === normalized) {
        return { url, confidence: 0.95 };
      }
      
      // Calculate similarity score
      let score = 0;
      
      // One contains the other
      if (normalized.includes(keyNormalized)) {
        score = keyNormalized.length / normalized.length;
      } else if (keyNormalized.includes(normalized)) {
        score = normalized.length / keyNormalized.length;
      }
      
      // Levenshtein distance for close matches
      if (score === 0) {
        const distance = this.levenshteinDistance(normalized, keyNormalized);
        const maxLength = Math.max(normalized.length, keyNormalized.length);
        const similarity = 1 - (distance / maxLength);
        
        if (similarity > 0.7) {
          score = similarity;
        }
      }
      
      if (score > bestScore) {
        bestScore = score;
        bestMatch = { url, confidence: score };
      }
    }
    
    // Return best match if confidence is high enough
    if (bestMatch && bestMatch.confidence > 0.7) {
      return bestMatch;
    }
    
    return null;
  }
  
  // Calculate Levenshtein distance for fuzzy matching
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
  
  // Validate that a logo URL is accessible
  private async validateLogoUrl(url: string): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      const response = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeout);
      
      // Check if the response is successful and is an image
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        // Accept various image types and SVG
        return contentType ? (
          contentType.startsWith('image/') || 
          contentType.includes('svg')
        ) : false;
      }
      
      return false;
    } catch (error) {
      // URL is not accessible or timed out
      return false;
    }
  }
  
  // Get cached logo from database
  private async getCachedLogo(companyName: string) {
    try {
      const [cached] = await db.select()
        .from(companyLogos)
        .where(eq(companyLogos.companyName, companyName))
        .limit(1);
      
      return cached;
    } catch (error) {
      console.error('Error getting cached logo:', error);
      return null;
    }
  }
  
  // Cache a logo result
  private async cacheLogo(companyName: string, result: LogoSearchResult) {
    try {
      await db.insert(companyLogos)
        .values({
          companyName,
          logoUrl: result.url,
          thumbnailUrl: result.thumbnailUrl,
          source: result.source,
          confidenceScore: result.confidence,
          metadata: result.metadata,
          isVerified: false
        })
        .onConflictDoUpdate({
          target: companyLogos.companyName,
          set: {
            logoUrl: result.url,
            thumbnailUrl: result.thumbnailUrl,
            source: result.source,
            confidenceScore: result.confidence,
            metadata: result.metadata,
            updatedAt: new Date(),
            lastUsed: new Date()
          }
        });
    } catch (error) {
      console.error('Error caching logo:', error);
    }
  }
  
  // Normalize company name for consistency
  private normalizeCompanyName(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/[^\w\s-]/g, ''); // Remove special characters except spaces and hyphens
  }
  
  // Verify and confirm a logo
  async confirmLogo(companyName: string, logoUrl: string): Promise<boolean> {
    try {
      const normalizedName = this.normalizeCompanyName(companyName);
      
      // Update or insert the confirmed logo
      await db.insert(companyLogos)
        .values({
          companyName: normalizedName,
          logoUrl,
          isVerified: true,
          confidenceScore: 1.0,
          source: 'user_confirmed'
        })
        .onConflictDoUpdate({
          target: companyLogos.companyName,
          set: {
            logoUrl,
            isVerified: true,
            confidenceScore: 1.0,
            updatedAt: new Date(),
            lastUsed: new Date()
          }
        });
      
      return true;
    } catch (error) {
      console.error('Error confirming logo:', error);
      return false;
    }
  }
  
  // Alias for backward compatibility
  async findBestLogo(companyName: string): Promise<LogoSearchResult | null> {
    return this.searchCompanyLogo(companyName);
  }
}

// Export singleton instance
export const companyLogoService = new CompanyLogoService();