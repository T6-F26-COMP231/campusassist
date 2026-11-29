import AppHeader from '../components/AppHeader';
import { STAFF_HOME_ITEMS } from '../lib/staffHome';
import './RequestHelp.css';
import './Home.css';

// Story 35: Faculty Staff open the directory or Report Barrier from this screen.
export default function StaffHome({ onBack, actions }) {
  return (
    <div className="screen">
      <AppHeader subtitle="Faculty Staff" onBack={onBack} />

      <main className="content home">
        <h2 className="page-title">Staff Home</h2>
        <p>Open the directory, or report a barrier near your classroom.</p>

        <ul className="homegroup__list">
          {STAFF_HOME_ITEMS.map((item) => (
            <li key={item.action}>
              <button
                type="button"
                className={`homecard ${item.primary ? 'homecard--primary' : ''}`}
                onClick={actions[item.action]}
              >
                <span className="homecard__label">{item.label}</span>
                <span className="homecard__hint">{item.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
