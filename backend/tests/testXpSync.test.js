const { SOURCES } = require("../utils/testXpSync");
const models = require("../models");

describe("test XP sync configuration", () => {
  test("every source maps to a model with the fields it reads", () => {
    SOURCES.forEach((source) => {
      const model = models[source.model];
      expect(model).toBeDefined();
      expect(model.rawAttributes.userId).toBeDefined();
      if (source.graded === false) {
        expect(model.rawAttributes.isDraft).toBeDefined();
        expect(model.rawAttributes.submittedAt).toBeDefined();
      } else {
        expect(model.rawAttributes[source.correct]).toBeDefined();
        expect(model.rawAttributes[source.total]).toBeDefined();
      }
    });
  });
});
