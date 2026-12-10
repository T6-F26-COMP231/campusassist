import AppHeader from '../components/AppHeader';
import './RequestHelp.css';

// Story 35: the directory screen Staff Home opens. Colleague search is a later story.
export default function Directory({ onBack }) {
  return (
    <div className="screen">
      <AppHeader subtitle="Directory" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Directory</h2>
        <p>Look up a colleague or a campus office. Search is coming in a later story.</p>
      </main>
    </div>
  );
}
