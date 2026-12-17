import {BookmarkIcon} from "@heroicons/react/24/outline";
import {BookmarkIcon as SavedBookmarkIcon} from "@heroicons/react/24/solid";

export default function ArticleBookmarkButton({saved,onClick,disabled,ariaBusy,privatePreview=false}){
 const label=privatePreview
  ? (saved?"Remove this browser’s bookmark":"Bookmark this article in this browser")
  : (saved?"Remove article bookmark":"Bookmark this article");
 return <button className="personal-tools-save" type="button" disabled={disabled} aria-pressed={saved}
   aria-busy={ariaBusy} aria-label={label} title={privatePreview?label:saved?"Remove bookmark":"Bookmark article"}
   onClick={onClick}>{saved?<SavedBookmarkIcon aria-hidden="true"/>:<BookmarkIcon aria-hidden="true"/>}</button>;
}
