/* Pages that stay online but are kept out of search: short translations of the PDF tools, blog posts and guides (the Chinese guides are full length and stay).
 * Their English versions, and the translated home, image and shipping pages, stay indexable.
 * To put a language back, expand its pages first, then narrow this pattern. */
'use strict';
const pattern=/^(?:(?:es|fr|de|pt|ar|hi|id|tr|zh)\/(?:tools|blog)\/|(?:es|fr|de|pt|ar|hi|id|tr)\/guides\/.)/;
module.exports={EXPECTED:301,isUnlisted:route=>pattern.test(String(route).replace(/^https:\/\/docvelio\.com/,'').replace(/^\//,''))};
