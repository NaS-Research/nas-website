import Link from 'next/link';
import {redirect} from 'next/navigation';
import {emailEnabled} from '@/lib/auth/config.mjs';
import {instituteMember} from '@/lib/auth/institute-member';
import {memberName} from '@/lib/member/presentation.mjs';
import {shuffledLearningModules} from '@/lib/publicLearningModules.mjs';
import {signOut} from '@/app/login/actions';
import Footer from '@/components/Footer';
import SavedItems from './SavedItems';
import styles from './account.module.css';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Account | NaS',robots:{index:false,follow:false,nocache:true}};

export default async function AccountPage({searchParams}) {
  const user = await instituteMember();
  if (!user) redirect('/login?next=%2Faccount');
  const {tab,kind} = await searchParams;
  if (tab === 'saved') {
    redirect(kind === 'module' ? '/institute#workspace-modules' : '/institute#workspace-reading-list');
  }

  const name = memberName(user);
  const learningModules = shuffledLearningModules();
  return <>
    <div className={'nas-shell '+styles.page}>
      <header className={styles.header}>
        <h1>Account</h1>
        <nav aria-label="Account sections"><a href="#saved-items">Saved Items</a><a href="#settings">Settings</a></nav>
      </header>
      <section id="saved-items" aria-labelledby="saved-heading">
        <h2 id="saved-heading">Saved Items</h2>
        <SavedItems userId={user.id} learningModules={learningModules}/>
      </section>
      <section id="settings" aria-labelledby="settings-heading">
        <h2 id="settings-heading">Settings</h2>
        <dl>
          {name && <div><dt>Name</dt><dd>{name}</dd></div>}
          {user.email && <div><dt>Email</dt><dd>{user.email}</dd></div>}
        </dl>
        <div className={styles.actions}>
          {emailEnabled() && <Link href="/login?mode=reset">Reset password</Link>}
          <form action={signOut}><button type="submit">Sign out</button></form>
        </div>
      </section>
    </div>
    <Footer/>
  </>;
}
