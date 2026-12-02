import trips from './seeds/trips.json' with { type: 'json' };
import schedules from './seeds/schedules.json' with { type: 'json' };
import stations from './seeds/stations.json' with { type: 'json' };
import ticketClasses from './seeds/ticket-classes.json' with { type: 'json' };
import trains from './seeds/trains.json' with { type: 'json' };

const starterCollections = [
  ['trips', trips],
  ['schedules', schedules],
  ['stations', stations],
  ['ticketClasses', ticketClasses],
  ['trains', trains]
];

const standardRoles = ['customer', 'admin'];

const initializeDatabase = async (db) => {
  if (!db) {
    throw new Error('A database connection is required to initialize data.');
  }

  // Initialize the starter collections.
  for (const [collectionName, documents] of starterCollections) {
    const collection = db.collection(collectionName);
    await collection.deleteMany({});
    await collection.insertMany(documents);
  }

  // Create a unique index for role names.
  const rolesCollection = db.collection('roles');
  await rolesCollection.createIndex({ name: 1 }, { unique: true });

  // Seed standard roles without replacing existing role IDs.
  for (const roleName of standardRoles) {
    await rolesCollection.updateOne(
      { name: roleName },
      { $setOnInsert: { name: roleName } },
      { upsert: true }
    );
  }
};

export { initializeDatabase, starterCollections, standardRoles };