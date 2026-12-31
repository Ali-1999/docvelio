/* Pages that stay online but are kept out of search: short translations of the PDF tools and blog posts.
 * Their English versions, and the translated home, image, shipping and guide pages, stay indexable.
 * To put a language back, expand its pages first, then narrow this pattern. */
'use strict';
const pattern=/^(?:es|fr|de|pt|ar|hi|id|tr|zh)\/(?:tools|blog)\//;
module.exports={EXPECTED:261,isUnlisted:route=>pattern.test(String(route).replace(/^https:\/\/docvelio\.com/,'').replace(/^\//,''))};
