import fs from 'fs';

// Read the JSON file
const rawData = fs.readFileSync('document/horti_fix.json', 'utf8');
const data = JSON.parse(rawData);

// Extract village/district name from strings like "Desa Jogorogo-1, Jogorogo" to "Jogorogo"
const extractLocationName = (locationStr: string): string => {
  if (typeof locationStr === 'string' && locationStr.includes(',')) {
    const parts = locationStr.split(',');
    if (parts.length > 1) {
      return parts[1].trim(); // Get the part after the comma and trim whitespace
    }
  }
  return locationStr;
};

// Normalize the data
const normalizedData = data.map(item => {
  let horti_land_area = item.horti_land_area;
  
  // If it's a string, convert it to a number
  if (typeof horti_land_area === 'string') {
    // Replace comma with dot for proper decimal formatting
    horti_land_area = horti_land_area.replace(',', '.');
    // Convert to number
    horti_land_area = parseFloat(horti_land_area);
  }
  
  // Extract only the village name from strings like "Desa Jogorogo-1, Jogorogo"
  let village = item.village;
  if (typeof village === 'string') {
    village = extractLocationName(village);
  }
  
  // Extract only the district name from strings like "Desa Jogorogo-1, Jogorogo"
  let district = item.district;
  if (typeof district === 'string') {
    district = extractLocationName(district);
  }
  
  return {
    ...item,
    horti_land_area: horti_land_area,
    village: village,
    district: district
  };
});

// Write the normalized data back to the file
fs.writeFileSync('document/horti_fix.json', JSON.stringify(normalizedData, null, 2));
console.log('Normalization complete!');