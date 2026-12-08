import connector from "#models/databaseUtil";

const applicationSchema = {
  ERPID: { type: String, required: true },
  type: {
    type: String,
    enum: ["insert", "update", "delete"],
    required: true,
  },
  data: {
    type: connector.Schema.Types.ObjectId,
    ref: "Data",
    required: true,
  },
  collectionName: { type: String, required: true },
};
const Application = connector.model("Application", applicationSchema);

function mapCollectionField(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const mapped = { ...obj };
  if (mapped.collection !== undefined && mapped.collectionName === undefined) {
    mapped.collectionName = mapped.collection;
  }
  delete mapped.collection;
  return mapped;
}

// crud operation
async function create(applicationData) {
  const { ERPID, type, data, collectionName } =
    mapCollectionField(applicationData);
  const application = new Application({
    ERPID,
    type,
    data,
    collectionName,
  });
  const applicationDoc = await application.save();
  return applicationDoc;
}

async function createMultiple(applicationDataArray) {
  const applications = applicationDataArray.map((item) => {
    const { ERPID, type, data, collectionName } = mapCollectionField(item);
    return Application({
      ERPID,
      type,
      data,
      collectionName,
    });
  });

  const applicationDocs = await Application.insertMany(applications);
  return applicationDocs;
}

async function read(filter, limit = 0, page = 1) {
  const mappedFilter = mapCollectionField(filter);
  const applicationDoc = await Application.find(mappedFilter)
    .limit(limit)
    .skip((page - 1) * limit)
    .exec();
  const count = await Application.count();
  const totalPages = Math.ceil(count / limit);
  return { totalPages, data: applicationDoc };
}

async function update(filter, updateObject, options = { multi: true }) {
  const mappedFilter = mapCollectionField(filter);
  const mappedUpdate = mapCollectionField(updateObject);
  const updateApplication = await Application.updateMany(
    mappedFilter,
    { $set: mappedUpdate },
    options,
  );
  return updateApplication.acknowledged;
}

async function remove(filter) {
  const mappedFilter = mapCollectionField(filter);
  const deleteApplication = await Application.deleteMany(mappedFilter).exec();
  return deleteApplication.acknowledged;
}

export default {
  create,
  read,
  update,
  remove,
  createMultiple,
};
