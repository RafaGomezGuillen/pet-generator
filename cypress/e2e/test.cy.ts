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

describe("Phone layout and preferences", () => {
  it("exposes both collections and all eight shortcuts on a short phone", () => {
    cy.viewport(320, 640);
    cy.visit("/pet-generator/");
    cy.get(".collection a")
      .should("have.length", 8)
      .each(($item) => {
        cy.wrap($item)
          .should("be.visible")
          .and(([link]) => {
            const bounds = link.getBoundingClientRect();
            expect(bounds.bottom).to.be.at.most(640);
            expect(bounds.height).to.be.at.least(44);
          });
      });
  });
  it("keeps the selected appearance after the menu closes and on reload", () => {
    cy.viewport(390, 844);
    cy.visit("/pet-generator/");
    cy.get("ion-menu-button").click();
    cy.get('[aria-label="dark theme"]').click();
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get('[aria-label="Close menu"]').click();
    cy.get("ion-menu").should("not.have.class", "show-menu");
    cy.reload();
    cy.get("html").should("have.attr", "data-theme", "dark");
  });
});
