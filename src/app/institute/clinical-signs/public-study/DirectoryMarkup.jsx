export default function DirectoryMarkup(){
return <div className="study-frame directory">

<header><div className="brand"><a href="/institute">NaS Institute</a></div>
<h1>Clinical Signs</h1><p className="lede">Compare typical findings with clinical signs, symptoms and medication-related effects. Each entry uses the clearest way to show what changes.</p></header>
<section aria-label="Find a clinical example">
<form id="directory-filters" className="directory-filters" role="search">
<div className="filter-field"><label htmlFor="search">Search the directory</label><input id="search" type="search" placeholder="Try “nystagmus” or “eyes”" autoComplete="off"/></div>
<div className="filter-field"><label htmlFor="area">Body area</label><select id="area" name="area"><option value="">All body areas</option></select></div>
<div className="filter-field"><label htmlFor="type">Type</label><select id="type" name="type"><option value="">All types</option></select></div>
</form>
<p id="result-status" className="directory-count" aria-live="polite"></p>
<div id="results"><a className="result-card" href="/institute/clinical-signs?case=horizontal-jerk-nystagmus"><div><div className="result-meta">Eyes · Sign</div><h2>Nystagmus</h2><p>Compare steady fixation with a right-beating horizontal jerk.</p><span className="result-action">Compare movement ↗</span></div></a></div>
<div id="empty" className="result-card" hidden><div><h2>No matching examples</h2><p>Try a different word or clear the filters.</p><button id="clear" type="button">Clear filters</button></div></div>
</section>
<footer>Clinical education. Examples are schematic, not patient recordings.</footer>

</div>;
}
