const root = "/pet-generator";
const dogImage = "https://images.dog.ceo/breeds/beagle/test.jpg";

function checkMediaLinks(count: number) {
  cy.get(".media")
    .should("have.length", count)
    .should(($items) => {
      for (const item of $items.toArray()) {
        const file = item
          .querySelector(".frame img, .frame video")
          ?.getAttribute("src");
        const source = item.querySelector('a[target="_blank"]');
        expect(file).to.match(/^blob:/);
        expect(source?.getAttribute("href")).to.equal(file);
        expect(
          item.querySelector("a[download]")?.getAttribute("href"),
        ).to.equal(file);
      }
    });
}

describe("Ionic navigation and generators", () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    const image = {
      fixture: "sample.gif,null",
      headers: { "content-type": "image/gif" },
    };
    cy.intercept("https://cataas.com/**", image).as("catFile");
    cy.intercept("https://random.dog/**", image).as("dogGif");
    cy.intercept(/random\.dog\/.*\.mp4/i, {
      fixture: "clip.mp4,null",
      headers: { "content-type": "video/mp4" },
    });
    cy.intercept("https://images.dog.ceo/**", image).as("dogPhoto");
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
    cy.wait("@catFile")
      .its("request.url")
      .should("eq", "https://cataas.com/cat?cat1");
    checkMediaLinks(3);
    cy.go("back");
    cy.contains("h2", "Cats").should("be.visible");
  });

  it("shows both gallery results above the fold in landscape", () => {
    cy.viewport(640, 375);
    cy.visit(root + "/cat/image-generator");
    cy.get(".results .frame img")
      .should("have.length", 2)
      .should(($images) => {
        const [first, second] = $images
          .toArray()
          .map((img) => img.getBoundingClientRect());
        expect(first.height).to.be.greaterThan(0);
        expect(first.right).to.be.lessThan(second.left);
        expect(Math.max(first.bottom, second.bottom)).to.be.at.most(375);
      });
  });

  it("keeps GIF counts in range", () => {
    cy.visit(root + "/cat/gif-generator");
    cy.get("ion-input input").clear().type("11");
    cy.contains("ion-button", "Generate GIF")
      .shadow()
      .find("button")
      .should("be.disabled");
    cy.contains("Enter a whole number").should("be.visible");
    cy.get("ion-input input").clear().type("1");
    cy.contains("ion-button", "Generate GIF").click();
    cy.get(".cat-generator-img-container img")
      .should("have.length", 1)
      .should("have.attr", "src")
      .and("match", /^blob:/);
    cy.wait("@catFile")
      .its("request.url")
      .should("eq", "https://cataas.com/cat/gif?cat1");
    checkMediaLinks(1);
  });

  it("encodes captions and refreshes Source and Download with the preview", () => {
    cy.viewport(390, 844);
    cy.intercept("https://cataas.com/cat/says/**").as("caption");
    cy.visit(root + "/cat/image-text-generator");
    checkMediaLinks(1);
    cy.get(".frame img")
      .invoke("attr", "src")
      .then((previous) => {
        cy.get("ion-input input").clear().type("a/b?c");
        cy.contains("ion-button", "Generate image").click();
        cy.wait("@caption")
          .its("request.url")
          .should("eq", "https://cataas.com/cat/says/a%2Fb%3Fc");
        cy.get(".frame img").should("not.have.attr", "src", previous);
        checkMediaLinks(1);
      });
  });

  it("fits all five custom settings on a narrow phone", () => {
    cy.viewport(320, 640);
    cy.visit(root + "/cat/custom-image-generator");
    cy.get("#open-picker").click();
    cy.get(".property select")
      .should("have.length", 5)
      .each(($select, index) => {
        cy.wrap($select)
          .should("be.visible")
          .and(([select]) => {
            const bounds = select.getBoundingClientRect();
            expect(bounds.left).to.be.at.least(0);
            expect(bounds.right).to.be.at.most(320);
            expect(bounds.height).to.be.at.least(44);
          });
        cy.wrap($select)
          .find("option:selected")
          .should(
            "have.text",
            ["Original", "No filter", "Image", "No fit", "Center"][index],
          );
      });
  });

  it("confirms five custom properties and discards a later edit", () => {
    cy.visit(root + "/cat/custom-image-generator");
    cy.get("#open-picker").click();
    cy.get(".property select").should("have.length", 5);
    cy.contains(".property", "filter")
      .find("select")
      .select("Mono")
      .should("have.value", "filter=mono&");
    cy.contains("ion-button", "Confirm").click();
    cy.get(".property select").should("not.exist");
    cy.get("#open-picker").click();
    cy.contains(".property", "filter")
      .find("select")
      .should("have.value", "filter=mono&")
      .select("Negative")
      .should("have.value", "filter=negate&");
    cy.contains("ion-button", "Cancel").click();
    cy.get(".property select").should("not.exist");
    cy.intercept({ hostname: "cataas.com", query: { filter: "mono" } }).as(
      "custom",
    );
    cy.contains("ion-button", "Generate image").click();
    cy.wait("@custom")
      .its("request.url")
      .should(
        "eq",
        "https://cataas.com/cat?type=square&filter=mono&position=center",
      );
    checkMediaLinks(1);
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
    cy.wait("@dogPhoto").its("request.url").should("eq", dogImage);
    checkMediaLinks(2);
  });

  it("uses the chosen breed on change and on regeneration", () => {
    cy.intercept("https://dog.ceo/api/breeds/list/all", {
      body: { message: { affenpinscher: [], beagle: [] } },
    });
    cy.intercept("https://dog.ceo/api/breed/beagle/**", {
      body: { message: dogImage, status: "success" },
    }).as("beagle");
    cy.visit(root + "/dog/image-generator-by-breed");
    cy.get(".breed-open").click();
    cy.get(".breed-option").should("have.length", 2);
    cy.get(".breed-search input").type("zzz");
    cy.contains("No matching breeds").should("be.visible");
    cy.contains("ion-button", "Apply breed")
      .shadow()
      .find("button")
      .should("be.disabled");
    cy.get(".breed-search input").clear().type("BEA");
    cy.get(".breed-option").should("have.length", 1);
    cy.contains(".breed-option", "beagle").click();
    cy.contains("ion-button", "Cancel").click();
    cy.get(".breed-open").should("contain", "affenpinscher").click();
    cy.contains(".breed-option", "beagle").click();
    cy.contains("ion-button", "Apply breed").click();
    cy.wait("@beagle");
    cy.contains("ion-button", "Generate image").click();
    cy.wait("@beagle");
    checkMediaLinks(1);
  });

  it("filters dog GIFs and sets the selected video source", () => {
    cy.visit(root + "/dog/gif-generator");
    cy.get(".dog-generator-img-container img").should("have.length", 2);
    cy.wait("@dogGif")
      .its("request.url")
      .should("match", /\.gif$/i);
    cy.wait("@dogGif")
      .its("request.url")
      .should("match", /\.gif$/i);
    checkMediaLinks(2);
    cy.intercept("https://random.dog/c.MP4").as("selectedVideo");
    cy.visit(root + "/dog/video-generator");
    cy.contains("ion-button", "Generate video").click();
    cy.wait("@selectedVideo");
    cy.get("video[controls]")
      .should("have.attr", "src")
      .and("match", /^blob:/);
    checkMediaLinks(1);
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
