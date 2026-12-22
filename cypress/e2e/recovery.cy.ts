describe("Availability and recovery", () => {
  const base = "/pet-generator";
  const image = {
    fixture: "sample.gif,null",
    headers: { "content-type": "image/gif" },
  };
  beforeEach(() => cy.viewport(360, 800));

  it("keeps the previous file visible while recovering from a failed caption", () => {
    cy.intercept("https://cataas.com/cat", image);
    let available = false;
    cy.intercept("https://cataas.com/cat/says/**", (req) => {
      req.reply(available ? image : { statusCode: 503 });
    }).as("caption");
    cy.visit(base + "/cat/image-text-generator");
    cy.get(".frame img")
      .should("be.visible")
      .invoke("attr", "src")
      .then((previous) => {
        cy.get("ion-input input").type("hello");
        cy.contains("ion-button", "Generate image").click();
        cy.wait("@caption")
          .its("request.url")
          .should("eq", "https://cataas.com/cat/says/hello");
        cy.contains(".notice", "outdated").should("be.visible");
        cy.get(".frame img")
          .should("be.visible")
          .and("have.attr", "src", previous);
        cy.get('.media-actions a[target="_blank"]')
          .should("have.attr", "href", previous)
          .then(() => {
            available = true;
          });
        cy.get(".notice", { timeout: 8500 }).should("not.exist");
        cy.get(".frame img")
          .should("not.have.attr", "src", previous)
          .invoke("attr", "src")
          .then((current) => {
            cy.get('.media-actions a[target="_blank"]').should(
              "have.attr",
              "href",
              current,
            );
          });
      });
  });

  it("keeps a working breed photo while the catalog needs manual recovery", () => {
    cy.intercept("https://dog.ceo/api/breed/**", {
      body: {
        message: "https://images.dog.ceo/breeds/test.jpg",
        status: "success",
      },
    });
    cy.intercept("https://images.dog.ceo/**", image);
    cy.intercept("https://dog.ceo/api/breeds/list/all", { statusCode: 403 });
    cy.visit(base + "/dog/image-generator-by-breed");
    cy.contains(".notice", "Access was denied").should("be.visible");
    cy.get(".frame img").should("be.visible");
    cy.intercept("https://dog.ceo/api/breeds/list/all", {
      body: { message: { affenpinscher: [] } },
    });
    cy.contains("button", "Retry").click();
    cy.get(".breed-open").should("be.enabled").click();
    cy.get(".breed-option").should("have.length", 1);
    cy.get(".notice").should("not.exist");
  });

  it("distinguishes an empty GIF catalog from a malformed response", () => {
    cy.intercept("https://random.dog/doggos", { body: ["a.jpg"] });
    cy.visit(base + "/dog/gif-generator");
    cy.contains("No GIFs available").should("be.visible");
    cy.intercept("https://random.dog/doggos", { body: { invalid: true } });
    cy.contains("ion-button", "Generate GIFs").click();
    cy.contains(".notice", "incomplete").should("be.visible");
    cy.contains("No GIFs available").should("not.exist");
  });
});
