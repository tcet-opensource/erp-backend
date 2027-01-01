import { jest } from "@jest/globals"; // eslint-disable-line import/no-extraneous-dependencies
import notificationModel from "#models/notification";
import userModel from "#models/user";
import connector from "#models/databaseUtil"; // Import your Express app instance

jest.mock("#util");
const { agent } = global;
let userId;

function cleanUp(callback) {
  notificationModel
    .remove({
      title: "Updated Title",
    })
    .then(() => {
      connector.disconnect((DBerr) => {
        if (DBerr) console.log("database disconnect error: ", DBerr);
        callback();
      });
    });
}

afterAll((done) => {
  cleanUp(done);
});

describe("Notification API", () => {
  beforeAll(async () => {
    const users = await userModel.read({}, 1);
    userId = users.data[0].id;
  });

  it("should create a new notification", async () => {
    const response = await agent.post("/notification/add").send({
      data: "Updated Notification Data",
      title: "Updated Title",
      from: userId,
      type: "Faculty",
      filter: [userId],
    });
    expect(response.status).toBe(200);
    expect(response.body.res).toMatch(/Added notification/);
    const notificationId = JSON.parse(response.res.text).id;
    await notificationModel.remove({ _id: notificationId });
  });

  it("rejects a notification with a nonexistent sender ID", async () => {
    const response = await agent.post("/notification/add").send({
      data: "Invalid Notification",
      title: "Invalid Notification",
      type: "Faculty",
      from: "000000000000000000000000",
      filter: [userId],
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid ID(s)");
  });

  it("rejects a notification with a nonexistent recipient ID", async () => {
    const response = await agent.post("/notification/add").send({
      data: "Invalid Notification",
      title: "Invalid Notification",
      type: "Faculty",
      from: userId,
      filter: ["000000000000000000000000"],
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid ID(s)");
  });

  it("rejects a notification with a malformed sender ID", async () => {
    const response = await agent.post("/notification/add").send({
      data: "Invalid Notification",
      title: "Invalid Notification",
      type: "Faculty",
      from: "not-an-object-id",
      filter: [],
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid ID(s)");
  });

  describe("after adding notification", () => {
    let notificationId;
    beforeEach(async () => {
      const id = await agent.post("/notification/add").send({
        data: "Sample Notification",
        title: "Test Title",
        from: userId,
        type: "Student",
        filter: [userId],
      });
      notificationId = JSON.parse(id.res.text).id;
    });
    afterEach(async () => {
      await notificationModel.remove({
        data: "Sample Notification",
        title: "Test Title",
        from: userId,
        type: "Student",
        filter: [userId],
      });
    });

    it("should update a notification entity", async () => {
      const response = await agent
        .post(`/notification/update/${notificationId}`)
        .send({
          data: "Updated Notification Data",
          title: "Updated Title",
          from: userId,
          type: "Faculty",
          filter: [userId],
        });

      expect(response.status).toBe(200);
      expect(response.body.res).toMatch(/Updated notification/);
    });

    it("should list notification entities", async () => {
      const response = await agent.get("/notification/list").send({
        data: "Sample Notification",
        title: "Test Title",
        from: userId,
        type: "Student",
        filter: [userId],
      });
      expect(response.status).toBe(200);
      expect(response.body.res).toBeDefined();
    });
  });
});
