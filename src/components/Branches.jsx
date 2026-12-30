import { google } from '../data.js';

function Plate({ name, address, tel, phone, children }) {
  return (
    <article><div className="plate"><i /><i /><i /><i />
      <h3>{name}</h3>
      <address>{address}</address>
      <a className="phone" href={'tel:' + tel}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z" /></svg>{phone}</a>
      {children}
    </div></article>
  );
}

export default function Branches() {
  return (
    <section className="branches" id="branches">
      <h2>Our Branches</h2>
      <p className="lead">All branches are open 9 AM to 9 PM</p>
      <div className="branch-grid">
        <Plate name="Adambakkam" address="No. 3, 5th Mohanapuri Street, Brindavan Nagar, Adambakkam, Chennai 600088" tel="+917010827167" phone="70108 27167">
          <a className="find" href={google} target="_blank" rel="noopener"><svg className="seek" viewBox="0 0 32 32" aria-hidden="true"><g><circle cx="14" cy="14" r="8.5" /><path d="M20.5 20.5 28 28" /></g></svg><span>Find it on Google</span></a>
        </Plate>
        <Plate name="Kakkan Nagar" address="No. 6, Kakkan Nagar 3rd Main Road, 2nd Cross Street, Adambakkam, Chennai 600088" tel="+919677737225" phone="96777 37225">
          <a className="find" href="https://www.google.com/maps/search/?api=1&query=Merlyn+Family+Salon+Kakkan+Nagar+Adambakkam+Chennai" target="_blank" rel="noopener"><svg className="pin" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="28" rx="7" ry="2.4" /><path d="M16 27C10 19 7 15.5 7 11.5a9 9 0 0 1 18 0C25 15.5 22 19 16 27zM16 8a3.6 3.6 0 1 0 0 7.2A3.6 3.6 0 0 0 16 8z" /></svg><span>Find it on Google Maps</span></a>
        </Plate>
      </div>
    </section>
  );
}
