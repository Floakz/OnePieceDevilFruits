import Header from "../../../Components/header/Header.jsx";
import Seo from "../../../Components/Seo.jsx";
import Footer from "../../../Components/footer/footer.jsx";
import { useRef } from "react";
import communityFruits, {
  COMMUNITY_DESCRIPTION,
  COMMUNITY_PATH,
  communityFruitPath,
} from "../../../lib/communityFruitCatalog.js";
import { siteUrl } from "../../../lib/siteUrls.js";
import CommunitySubmissionGuide from "./CommunitySubmissionGuide.jsx";
import CommunityFruitCard from "./CommunityFruitCard.jsx";
import styles from "./CommunityFruits.module.css";

export default function CommunityFruits() {
  const submissionRef = useRef(null);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Community Devil Fruits",
    url: siteUrl(COMMUNITY_PATH),
    description: COMMUNITY_DESCRIPTION,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: communityFruits.length,
      itemListElement: communityFruits.map((fruit, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: fruit.name,
        url: siteUrl(communityFruitPath(fruit)),
      })),
    },
  };
  return (
    <>
      <Seo
        title="Community Devil Fruits — Fan-Made Powers & Abilities"
        description={COMMUNITY_DESCRIPTION}
        canonical={siteUrl(COMMUNITY_PATH)}
        jsonLd={jsonLd}
      />
      <Header headerShown={false} compact />
      <main className={styles.catalog}>
        <div className={styles.intro}>
          <h1>
            Community
            <br />
            <span className="colorYellow">Devil Fruits</span>
          </h1>
          <p>
            Original Devil Fruit ideas from the community. Open a concept to
            explore how its power works and what can stop it.
          </p>
          <a
            className={styles.textLink}
            href="#submit-fruit"
            onClick={() => {
              if (submissionRef.current) submissionRef.current.open = true;
            }}
          >
            Have a complete concept? Submit it
          </a>
        </div>
        <section aria-label="Selected community fruits" className={styles.grid}>
          {communityFruits.map((fruit) => (
            <CommunityFruitCard key={fruit.slug} fruit={fruit} />
          ))}
        </section>
        <CommunitySubmissionGuide disclosureRef={submissionRef} />
      </main>
      <Footer />
    </>
  );
}
