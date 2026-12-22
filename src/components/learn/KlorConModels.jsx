import { profileCovers } from "@/data/drugProfileCovers.mjs";
import styles from "./KlorConModels.module.css";

const cover = profileCovers["potassium-chloride"];

export default function KlorConModels() {
  return <section id="klor-con-10" aria-labelledby="klor-con-title" className={styles.models}>
    <h2 id="klor-con-title">Klor-Con 10 in 3D</h2>
    <p>One U.S. example of extended-release potassium chloride. Each tablet contains 10 mEq of potassium (750 mg of potassium chloride). The bottle shown holds 100 tablets.</p>
    <figure className={styles.cover}>
      <img src={cover.src} alt={cover.alt} width="1080" height="1000" loading="lazy" />
    </figure>
    <div className={styles.pair}>
      <a href="/institute/3d-studio?model=klor-con-10-tablet"><img src="/studio/anatomy/library-thumbnails/klor-con-10-tablet-4f1d089fd1ac99ec.webp" width="960" height="816" loading="lazy" alt="" /><span>View tablet in 3D</span></a>
      <a href="/institute/3d-studio?model=klor-con-10-bottle"><img src="/studio/anatomy/library-thumbnails/klor-con-10-bottle-fe09797baacf9fe3.webp" width="960" height="816" loading="lazy" alt="" /><span>View bottle in 3D</span></a>
    </div>
    <p>Illustrations for learning only. Other formulations and packaging vary. Do not use these models to identify medication. <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1ff53330-065c-4213-9c0c-ac498621d09d">View the DailyMed label</a></p>
  </section>;
}
