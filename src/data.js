// Curated sample data, not a live API. Costs are rough illustrative USD per day.
const d=(id,name,country,style,daily,text)=>({id,name,country,style,daily,text})
export const DESTINATIONS=[
 d('samarkand','Samarkand','Uzbekistan','Culture',50,'Tiled madrasas, the Registan and Silk Road history.'),
 d('istanbul','Istanbul','Turkey','Culture',80,'Mosques, bazaars and ferries between two continents.'),
 d('kyoto','Kyoto','Japan','Culture',140,'Temples, gardens and quiet old streets.'),
 d('bali','Bali','Indonesia','Beach',65,'Rice terraces, surf beaches and temples.'),
 d('interlaken','Interlaken','Switzerland','Nature',220,'Two lakes with Alpine hikes all around.'),
 d('paris','Paris','France','City',190,'Museums, cafés and long walks by the Seine.')]
export const EXPENSE=['Accommodation','Transport','Food','Activities','Shopping','Other']
export const STARTER=[['Passport','Documents'],['Phone charger','Electronics'],['Toothbrush','Toiletries'],['Comfortable shoes','Clothing']]
