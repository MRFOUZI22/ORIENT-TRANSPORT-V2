# Database Population Script

This script populates the database with realistic Algerian data for testing and development purposes.

## What it does

The script creates:
- **15 Drivers** - With Algerian names, license numbers, and phone numbers
- **10 Trucks** - With realistic truck models, numbers, and status
- **10 Tasks** - Algerian transport routes (Algiers-Oran, Constantine-Setif, etc.)

## How to use

### Option 1: Using npm script (Recommended)
```bash
npm run populate-db
```

### Option 2: Direct node command
```bash
node src/main/db/populate-db.js
```

## Important Notes

⚠️ **Before running the script:**
1. Make sure you have deleted the existing database: `src/main/db/app.db`
2. The script will create a fresh database with all tables
3. You'll lose any existing data

⚠️ **Note:** This script only populates base data (Drivers, Trucks, Tasks). 
You can create Weekly Missions manually through the application interface.

## Example Output

```
🚀 Starting database population with Algerian data...
============================================================
✓ Database initialized

Creating 15 drivers...
✓ Created driver: Mohamed Benali
✓ Created driver: Ahmed Boukhari
...

Creating 10 trucks...
✓ Created truck: 16AB1234 - Mercedes Actros
✓ Created truck: 31XY5678 - Volvo FH
...

Creating 10 tasks...
✓ Created task: Algiers to Oran (TRIP001) - 432km
✓ Created task: Algiers to Constantine (TRIP002) - 430km
✓ Created task: Algiers to Annaba (TRIP003) - 600km
...

============================================================
✅ Database population completed!
============================================================
📊 Summary:
   - 15 Drivers created
   - 10 Trucks created
   - 10 Tasks created
============================================================

📋 Sample Drivers:
   • Mohamed Benali (License: AB1234)
   • Ahmed Boukhari (License: CD5678)
   • Ali Benzema (License: EF9012)

🚛 Sample Trucks:
   • 16AB1234 - Mercedes Actros
   • 31XY5678 - Volvo FH
   • 01MN4567 - Scania R

🛣️  Sample Tasks:
   • Algiers to Oran (TRIP001) - 432km
   • Algiers to Constantine (TRIP002) - 430km
   • Algiers to Annaba (TRIP003) - 600km

✨ Population complete! You can now use the application.
```

## Data Details

### Drivers
- Algerian first and last names
- Realistic license plate numbers (e.g., AB1234)
- Algerian phone numbers (format: 0XX XXX XX XX)

### Trucks
- Common truck models (Mercedes, Volvo, Scania, etc.)
- Realistic truck numbers with wilaya codes
- Random distance and fuel expenses
- Mostly "Active" status with some "Maintenance"

### Tasks
- Real Algerian transport routes
- Pre-calculated distances and prices
- Driver payment percentages
- City pairs: Algiers-Oran, Constantine-Setif, etc.

## After Running

Once the script completes, you can:
1. Start your application: `npm start`
2. Login with: username `admin`, password `admin`
3. You'll see all the populated data in:
   - Drivers screen
   - Trucks screen  
   - Tasks screen
4. You can now create Weekly Missions manually using the application interface

## Troubleshooting

If you encounter errors:
1. Make sure the database file doesn't exist or is deleted
2. Check that all required modules are in place
3. Ensure Node.js and npm are installed

## Customizing

You can modify the numbers in the script:
- `populateDrivers(15)` - Change number of drivers
- `populateTrucks(10)` - Change number of trucks
- `populateTasks(10)` - Change number of tasks (max 10 routes available)

Edit `src/main/db/populate-db.js` to adjust these values.
