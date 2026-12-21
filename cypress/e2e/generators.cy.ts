const root = "/pet-generator";
const dogImage = "https://images.dog.ceo/breeds/beagle/test.jpg";

describe("Ionic navigation and generators", () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    const image = {
      fixture: "sample.gif,null",
      headers: { "content-type": "image/gif" },
    };
    cy.intercept("https://cataas.com/**", image);
    cy.intercept("https://random.dog/**", image);
    cy.intercept(/random\.dog\/.*\.mp4/i, {
      fixture: "clip.mp4,null",
      headers: { "content-type": "video/mp4" },
    });
    cy.intercept("https://images.dog.ceo/**", image);
    cy.intercept("https://random.dog/doggos", {
      body: ["a.gif", "b.GIF", "c.MP4", "d.png"],
    });
    cy.intercept(/^https:\/\/cataas\.com\/cat(\/gif)?\?.*json=true/, {
      body: { id: "cat1" },
    });
    cy.intercept("https://dog.ceo/api/**", {
      body: { message: dogImage, status: "success" },
    });
  });

  it("navigates from home, generates cat images, then goes back", () => {
    cy.visit(root + "/");
    cy.get(".cat .portrait").click({ scrollBehavior: "center" });
    cy.location("pathname").should("eq", root + "/cat/image-generator");
    cy.get(".cat-generator-img-container img").should("have.length", 2);
    cy.get("ion-input input").clear().type("3");
    cy.contains("ion-button", "Generate image").click();
    cy.get(".cat-generator-img-container img").should("have.length", 3);
    cy.get(".cat-generator-img-container a")
      .first()
      .should("have.attr", "href", "https://cataas.com/cat?cat1");
    cy.go("back");
    cy.contains("h2", "Cats").should("be.visible");
  });

  it("keeps GIF counts in range", () => {
    cy.visit(root + "/cat/gif-generator");
    cy.get("ion-input input").clear().type("11");
    cy.contains("ion-button", "Generate GIF").should("have.attr", "disabled");
    cy.contains("Enter a whole number").should("be.visible");
    cy.get("ion-input input").clear().type("1");
    cy.contains("ion-button", "Generate GIF").click();
    cy.get(".cat-generator-img-container img")
      .should("have.length", 1)
      .should("have.attr", "src")
      .and("match", /^blob:/);
    cy.get(".media-actions a")
      .first()
      .should("have.attr", "href", "https://cataas.com/cat/gif?cat1");
  });

  it("encodes captions and uses the same link for download", () => {
    cy.viewport(390, 844);
    cy.visit(root + "/cat/image-text-generator");
    cy.get("ion-input input").clear().type("a/b?c");
    cy.contains("ion-button", "Generate image").click();
    const url = "https://cataas.com/cat/says/a%2Fb%3Fc";
    cy.get(".cat-generator-img-container img")
      .should("have.attr", "src")
      .and("match", /^blob:/);
    cy.get(".media-actions a[download]")
      .should("have.attr", "href")
      .then((href) => cy.get(".frame img").should("have.attr", "src", href));
    cy.get(".cat-generator-img-container a").should("have.attr", "href", url);
  });

  it("fits all five picker columns on a narrow phone", () => {
    cy.viewport(360, 800);
    cy.visit(root + "/cat/custom-image-generator");
    cy.get("#open-picker").click();
    cy.get("ion-picker-column").should("have.length", 5);
    for (const label of [
      "Original",
      "No filter",
      "Image",
      "No fit",
      "Center",
    ]) {
      cy.contains("ion-picker-column-option", label)
        .should("be.visible")
        .and(([option]) => {
          const bounds = option.getBoundingClientRect();
          expect(bounds.left).to.be.at.least(0);
          expect(bounds.right).to.be.at.most(360);
        });
    }
  });

  it("confirms five custom properties and discards a later edit", () => {
    cy.visit(root + "/cat/custom-image-generator");
    cy.get("#open-picker").click();
    cy.get("ion-picker-column").should("have.length", 5);
    cy.contains("ion-picker-column-option", "Mono")
      .shadow()
      .find('[role="button"]')
      .should("be.visible")
      .then(([button]) => button.click());
    cy.get('ion-picker-column[aria-label="filter"]').should(
      "have.prop",
      "value",
      "filter=mono&",
    );
    cy.contains("ion-button", "Confirm").click();
    cy.get("ion-picker").should("not.exist");
    cy.get("#open-picker").click();
    cy.contains("ion-picker-column-option", "Negative")
      .shadow()
      .find('[role="button"]')
      .should("be.visible")
      .then(([button]) => button.click());
    cy.get('ion-picker-column[aria-label="filter"]').should(
      "have.prop",
      "value",
      "filter=negate&",
    );
    cy.contains("ion-button", "Cancel").click();
    cy.get("ion-picker").should("not.exist");
    cy.contains("ion-button", "Generate image").click();
    cy.get(".cat-generator-img-container a")
      .first()
      .should(
        "have.attr",
        "href",
        "https://cataas.com/cat?type=square&filter=mono&position=center",
      );
    cy.contains("ion-button", "Selected inputs").click();
    cy.contains("ion-modal dd", "Mono").should("be.visible");
    cy.contains("ion-button", "Close").click();
  });

  it("opens the dog generator from the side menu", () => {
    cy.visit(root + "/");
    cy.get("ion-menu ion-list")
      .contains("Dogs")
      .parent()
      .contains("ion-item", /^Image generator$/)
      .click();
    cy.location("pathname").should("eq", root + "/dog/image-generator");
    cy.get(".dog-generator-img-container img").should("have.length", 2);
    cy.get(".dog-generator-img-container a")
      .first()
      .should("have.attr", "href", dogImage);
  });

  it("uses the chosen breed on change and on regeneration", () => {
    cy.intercept("https://dog.ceo/api/breeds/list/all", {
      body: { message: { affenpinscher: [], beagle: [] } },
    });
    cy.intercept("https://dog.ceo/api/breed/beagle/**", {
      body: { message: dogImage, status: "success" },
    }).as("beagle");
    cy.visit(root + "/dog/image-generator-by-breed");
    cy.get("ion-select-option").should("have.length", 2);
    cy.get("ion-select").click();
    cy.contains("ion-alert button", "beagle").click();
    cy.contains("ion-alert button", "OK").click();
    cy.wait("@beagle");
    cy.contains("ion-button", "Generate image").click();
    cy.wait("@beagle");
  });

  it("filters dog GIFs and sets the selected video source", () => {
    cy.visit(root + "/dog/gif-generator");
    cy.get(".dog-generator-img-container img").should("have.length", 2);
    cy.get(".media-actions a:first-child")
      .should("have.length", 2)
      .each(($image) => {
        expect($image.attr("href")).to.match(/\.gif$/i);
      });
    cy.visit(root + "/dog/video-generator");
    cy.contains("ion-button", "Generate video").click();
    cy.get("video[controls]")
      .should("have.attr", "src")
      .and("match", /^blob:/);
    cy.get(".media-actions a")
      .first()
      .should("have.attr", "href", "https://random.dog/c.MP4");
  });

  it("keeps the dog menu usable during a Cataas outage", () => {
    cy.intercept(/^https:\/\/cataas\.com\/cat\?.*json=true/, {
      statusCode: 503,
    });
    cy.visit(root + "/cat/image-generator");
    cy.contains(".notice", "temporarily unavailable").should("be.visible");
    cy.contains("ion-list-header", "Cats").should("be.visible");
    cy.contains("ion-list-header", "Dogs")
      .parent()
      .contains("Image generator")
      .click();
    cy.get(".dog-generator-img-container img").should("have.length", 2);
  });
});
