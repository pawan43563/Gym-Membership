const { v4: uuidv4 } = require('uuid');

/**
 * Generic repository over a FileStore — mimics common DB operations.
 */
class JsonRepository {
  constructor(store) {
    this.store = store;
  }

  _serialize(value) {
    return JSON.parse(
      JSON.stringify(value, (_, v) => (v instanceof Date ? v.toISOString() : v))
    );
  }

  async findAll(filter = () => true, sortFn = null) {
    let items = await this.store.read();
    items = items.filter(filter);
    if (sortFn) items.sort(sortFn);
    return items;
  }

  async findById(id) {
    const items = await this.store.read();
    return items.find((item) => item._id === id) || null;
  }

  async findOne(filter) {
    const items = await this.store.read();
    return items.find(filter) || null;
  }

  async count(filter = () => true) {
    const items = await this.store.read();
    return items.filter(filter).length;
  }

  async create(data) {
    const items = await this.store.read();
    const now = new Date().toISOString();
    const record = this._serialize({
      _id: uuidv4(),
      ...data,
      createdAt: now,
      updatedAt: now,
    });
    items.push(record);
    await this.store.write(items);
    return record;
  }

  async insertMany(records) {
    const items = await this.store.read();
    const now = new Date().toISOString();
    const created = records.map((data) =>
      this._serialize({
        _id: uuidv4(),
        ...data,
        createdAt: now,
        updatedAt: now,
      })
    );
    items.push(...created);
    await this.store.write(items);
    return created;
  }

  async update(id, updates) {
    const items = await this.store.read();
    const index = items.findIndex((item) => item._id === id);
    if (index === -1) return null;

    items[index] = this._serialize({
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    await this.store.write(items);
    return items[index];
  }

  async deleteAll() {
    await this.store.write([]);
  }
}

module.exports = JsonRepository;
