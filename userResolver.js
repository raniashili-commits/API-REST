const dbPromise = require('./db');

function toJson(doc) {
  return doc ? doc.toJSON() : null;
}

async function findByEmail(usersCollection, email) {
  return usersCollection.findOne({ selector: { email } }).exec();
}

async function ensureUniqueEmail(usersCollection, email, excludedId = null) {
  const existing = await findByEmail(usersCollection, email);
  if (existing && existing.primary !== excludedId) {
    throw new Error('Adresse e-mail deja utilisee');
  }
}

module.exports = {
  user: async ({ id }) => {
    const { users } = await dbPromise;
    return toJson(await users.findOne(id).exec());
  },

  users: async () => {
    const { users } = await dbPromise;
    const docs = await users.find().exec();
    return docs.map((d) => d.toJSON());
  },

  addUser: async ({ name, email, password }) => {
    const { users, persistUsers, createId } = await dbPromise;
    await ensureUniqueEmail(users, email);
    const inserted = await users.insert({
      id: createId(), name, email, password
    });
    await persistUsers();
    return inserted.toJSON();
  },

  updateUser: async ({ id, name, email, password }) => {
    const { users, persistUsers } = await dbPromise;
    const doc = await users.findOne(id).exec();
    if (!doc) return null;
    await ensureUniqueEmail(users, email, id);
    const updated = await doc.incrementalPatch({ name, email, password });
    await persistUsers();
    return updated.toJSON();
  },

  deleteUser: async ({ id }) => {
    const { users, devices, persistUsers, persistDevices } = await dbPromise;
    const doc = await users.findOne(id).exec();
    if (!doc) return false;
    const userDevices = await devices.find({ selector: { userId: id } }).exec();
    for (const d of userDevices) await d.remove();
    await persistDevices();
    await doc.remove();
    await persistUsers();
    return true;
  },

  device: async ({ id }) => {
    const { devices } = await dbPromise;
    return toJson(await devices.findOne(id).exec());
  },

  devices: async () => {
    const { devices } = await dbPromise;
    const docs = await devices.find().exec();
    return docs.map((d) => d.toJSON());
  },

  devicesByUser: async ({ userId }) => {
    const { devices } = await dbPromise;
    const docs = await devices.find({ selector: { userId } }).exec();
    return docs.map((d) => d.toJSON());
  },

  addDevice: async ({ userId, name, type, serialNumber, status }) => {
    const { users, devices, persistDevices, createId } = await dbPromise;
    const user = await users.findOne(userId).exec();
    if (!user) throw new Error('Utilisateur introuvable');
    const inserted = await devices.insert({
      id: createId(), userId, name, type, serialNumber, status
    });
    await persistDevices();
    return inserted.toJSON();
  },

  updateDevice: async ({ id, name, type, serialNumber, status }) => {
    const { devices, persistDevices } = await dbPromise;
    const doc = await devices.findOne(id).exec();
    if (!doc) return null;
    const updated = await doc.incrementalPatch({ name, type, serialNumber, status });
    await persistDevices();
    return updated.toJSON();
  },

  deleteDevice: async ({ id }) => {
    const { devices, persistDevices } = await dbPromise;
    const doc = await devices.findOne(id).exec();
    if (!doc) return false;
    await doc.remove();
    await persistDevices();
    return true;
  }
};
