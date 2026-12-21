describe("Pet Generator", () => {
  beforeEach(() => {
    cy.intercept("https://cataas.com/**", { body: "" });
    cy.intercept("https://random.dog/**", {
      fixture: "clip.mp4,null",
      headers: { "content-type": "video/mp4" },
    });
  });

  it("Visits the app root url", () => {
    cy.visit("/");
    cy.location("pathname").should("match", /^\/pet-generator\/?$/);
    cy.contains("ion-menu ion-item.selected", "Home").should("exist");
    cy.get(".portrait .cta")
      .first()
      .should("have.css", "background-color", "rgb(44, 40, 35)");
    cy.contains("h1", "Choose your").should("be.visible");
    cy.contains("h2", "Cats").should("be.visible");
    cy.contains("h2", "Dogs").should("exist");
  });
});

describe("Mobile menu", () => {
  it("opens the menu and visits a generator on a narrow screen", () => {
    cy.viewport(390, 844);
    cy.intercept("https://cataas.com/**", { body: "" });
    cy.intercept("https://random.dog/**", {
      fixture: "clip.mp4,null",
      headers: { "content-type": "video/mp4" },
    });
    cy.visit("/");
    const opened = cy.spy().as("menuOpened");
    cy.get("ion-menu").then(([menu]) => {
      menu.addEventListener("ionDidOpen", opened, { once: true });
    });
    cy.get("ion-menu-button").should("be.visible").click();
    cy.get("@menuOpened").should("have.been.calledOnce");
    cy.contains("ion-menu ion-item", "Video generator")
      .should("be.visible")
      .click();
    cy.location("pathname").should("eq", "/pet-generator/dog/video-generator");
    cy.get("ion-menu").should("not.have.class", "show-menu");
    cy.get("video").should("be.visible");
  });
});
