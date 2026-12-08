import { jest } from "@jest/globals"; // eslint-disable-line import/no-extraneous-dependencies
import connector from "#models/databaseUtil";
import applicationModel from "#models/application";

jest.mock("#util");
const { agent } = global;

function cleanUp(callback) {
  applicationModel
    .remove({
      ERPID: "TEST_APP_001",
    })
    .then(() => {
      connector.disconnect((DBerr) => {
        if (DBerr) console.log("Database disconnect error: ", DBerr);
        callback();
      });
    });
}

afterAll((done) => {
  cleanUp(done);
});

describe("Application API", () => {
  it("should create application", async () => {
    const response = await agent.post("/application/add").send({
      ERPID: "TEST_APP_001",
      type: "insert",
      data: "64fc3c8bde9fa947ea1f412f",
      collection: "Student",
    });

    expect(response.status).toBe(200);
    expect(response.body.res).toMatch(/added application TEST_APP_001/);
    expect(response.body.id).toBeDefined();
    await applicationModel.remove({ _id: response.body.id });
  });

  describe("after adding application", () => {
    let id;

    beforeEach(async () => {
      const response = await agent.post("/application/add").send({
        ERPID: "TEST_APP_001",
        type: "update",
        data: "64fc3c8bde9fa947ea1f412f",
        collection: "Faculty",
      });
      id = response.body.id;
    });

    afterEach(async () => {
      await applicationModel.remove({
        ERPID: "TEST_APP_001",
      });
    });

    it("should list applications", async () => {
      const response = await agent
        .get("/application/list")
        .send({ ERPID: "TEST_APP_001" });

      expect(response.status).toBe(200);
      expect(response.body.res).toBeDefined();
      expect(Array.isArray(response.body.res.data)).toBe(true);
      expect(response.body.res.data.length).toBeGreaterThan(0);
    });

    it("should update application", async () => {
      const response = await agent
        .post(`/application/update/${id}`)
        .send({ type: "delete", collection: "Course" });

      expect(response.status).toBe(200);
      expect(response.body.res).toMatch(
        new RegExp(`${id} application updated`),
      );
    });

    it("should delete application", async () => {
      const response = await agent.delete(`/application/delete/${id}`);

      expect(response.status).toBe(200);
      expect(response.body.res).toMatch(/Application deleted successfully/);
    });
  });
});
