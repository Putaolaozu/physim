window.phet = {};
window.phet.chipper = {};
window.phet.chipper.project = 'coulombs-law';
window.phet.chipper.version = '1.0.11';
window.phet.chipper.buildTimestamp = '2021-09-23 05:37:00 UTC';
window.phet.chipper.brand = 'phet';
window.phet.chipper.locale = 'zh_CN';

// This simulation uses following third-party resources.  The following code block describes each resource
// and provides its licensing information.  The START and END tags make it easy to automatically parse
// and the entries are in JSON.  See getLicenseEntry.js for information about the attributes in each entry.
// ### START THIRD PARTY LICENSE ENTRIES ###
window.phet.chipper.thirdPartyLicenseEntries = {
  "lib": {
    "almond-0.2.9.js": {
      "text": [
        "Copyright (c) 2011-2014, The Dojo Foundation All Rights Reserved."
      ],
      "projectURL": "https://github.com/jrburke/almond",
      "license": "The MIT License",
      "notes": "Allows a RequireJS-based simulation to run in its compiled (smaller, faster) form",
      "licenseText": [
        "MIT License",
        "-----------",
        "",
        "Copyright (c) 2010-2011, The Dojo Foundation",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining a copy",
        "of this software and associated documentation files (the \"Software\"), to deal",
        "in the Software without restriction, including without limitation the rights",
        "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
        "copies of the Software, and to permit persons to whom the Software is",
        "furnished to do so, subject to the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be included in",
        "all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR",
        "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
        "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
        "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
        "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
        "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN",
        "THE SOFTWARE."
      ]
    },
    "base64-js-1.2.0.js": {
      "text": [
        "Copyright (c) 2014"
      ],
      "license": "The MIT License",
      "projectURL": "https://github.com/beatgammit/base64-js",
      "notes": "For converting typed arrays to base64 (helps converting encoded SVG data URLs)",
      "licenseText": [
        "The MIT License (MIT)",
        "",
        "Copyright (c) 2014",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining a copy",
        "of this software and associated documentation files (the \"Software\"), to deal",
        "in the Software without restriction, including without limitation the rights",
        "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
        "copies of the Software, and to permit persons to whom the Software is",
        "furnished to do so, subject to the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be included in",
        "all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR",
        "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
        "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
        "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
        "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
        "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN",
        "THE SOFTWARE.",
        ""
      ]
    },
    "FileSaver-b8054a2.js": {
      "text": [
        "Copyright (c) 2015 Eli Grey. (http://eligrey.com)"
      ],
      "license": "The MIT License",
      "projectURL": "https://github.com/eligrey/FileSaver.js",
      "notes": "Used for saving screenshot images",
      "licenseText": [
        "Copyright © 2014 Eli Grey.",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
        ""
      ]
    },
    "font-awesome-4.5.0": {
      "text": [
        "Created by Dave Gandy"
      ],
      "license": "Font Awesome licensed under SIL OFL 1.1 · Code licensed under MIT License · Documentation licensed under CC BY 3.0",
      "projectURL": "http://fontawesome.io/",
      "notes": "Provides shapes and icons for phet-io wrappers, SVG for icons in FontAwesomeNode",
      "licenseText": [
        "Copyright (c) 2013, Dave Gandy - http://fontawesome.io",
        "with Reserved Font Name Font Awesome.",
        "",
        "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        "This license is copied below, and is also available with a FAQ at:",
        "http://scripts.sil.org/OFL",
        "",
        "",
        "-----------------------------------------------------------",
        "SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007",
        "-----------------------------------------------------------",
        "",
        "PREAMBLE",
        "The goals of the Open Font License (OFL) are to stimulate worldwide",
        "development of collaborative font projects, to support the font creation",
        "efforts of academic and linguistic communities, and to provide a free and",
        "open framework in which fonts may be shared and improved in partnership",
        "with others.",
        "",
        "The OFL allows the licensed fonts to be used, studied, modified and",
        "redistributed freely as long as they are not sold by themselves. The",
        "fonts, including any derivative works, can be bundled, embedded,",
        "redistributed and/or sold with any software provided that any reserved",
        "names are not used by derivative works. The fonts and derivatives,",
        "however, cannot be released under any other type of license. The",
        "requirement for fonts to remain under this license does not apply",
        "to any document created using the fonts or their derivatives.",
        "",
        "DEFINITIONS",
        "\"Font Software\" refers to the set of files released by the Copyright",
        "Holder(s) under this license and clearly marked as such. This may",
        "include source files, build scripts and documentation.",
        "",
        "\"Reserved Font Name\" refers to any names specified as such after the",
        "copyright statement(s).",
        "",
        "\"Original Version\" refers to the collection of Font Software components as",
        "distributed by the Copyright Holder(s).",
        "",
        "\"Modified Version\" refers to any derivative made by adding to, deleting,",
        "or substituting -- in part or in whole -- any of the components of the",
        "Original Version, by changing formats or by porting the Font Software to a",
        "new environment.",
        "",
        "\"Author\" refers to any designer, engineer, programmer, technical",
        "writer or other person who contributed to the Font Software.",
        "",
        "PERMISSION & CONDITIONS",
        "Permission is hereby granted, free of charge, to any person obtaining",
        "a copy of the Font Software, to use, study, copy, merge, embed, modify,",
        "redistribute, and sell modified and unmodified copies of the Font",
        "Software, subject to the following conditions:",
        "",
        "1) Neither the Font Software nor any of its individual components,",
        "in Original or Modified Versions, may be sold by itself.",
        "",
        "2) Original or Modified Versions of the Font Software may be bundled,",
        "redistributed and/or sold with any software, provided that each copy",
        "contains the above copyright notice and this license. These can be",
        "included either as stand-alone text files, human-readable headers or",
        "in the appropriate machine-readable metadata fields within text or",
        "binary files as long as those fields can be easily viewed by the user.",
        "",
        "3) No Modified Version of the Font Software may use the Reserved Font",
        "Name(s) unless explicit written permission is granted by the corresponding",
        "Copyright Holder. This restriction only applies to the primary font name as",
        "presented to the users.",
        "",
        "4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font",
        "Software shall not be used to promote, endorse or advertise any",
        "Modified Version, except to acknowledge the contribution(s) of the",
        "Copyright Holder(s) and the Author(s) or with their explicit written",
        "permission.",
        "",
        "5) The Font Software, modified or unmodified, in part or in whole,",
        "must be distributed entirely under this license, and must not be",
        "distributed under any other license. The requirement for fonts to",
        "remain under this license does not apply to any document created",
        "using the Font Software.",
        "",
        "TERMINATION",
        "This license becomes null and void if any of the above conditions are",
        "not met.",
        "",
        "DISCLAIMER",
        "THE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,",
        "EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF",
        "MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT",
        "OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE",
        "COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,",
        "INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL",
        "DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING",
        "FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM",
        "OTHER DEALINGS IN THE FONT SOFTWARE.",
        ""
      ]
    },
    "game-up-camera-1.0.0.js": {
      "text": [
        "Copyright (c) BrainPOP"
      ],
      "license": "MIT",
      "projectURL": "https://github.com/phetsims/sherpa/blob/master/lib/game-up-camera-1.0.0.js",
      "notes": "Allows a simulation to return a snapshot to BrainPOP/GameUp/SnapThought",
      "licenseText": [
        "The MIT License (MIT) Copyright (c) 2016 BrainPOP",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
      ]
    },
    "he-1.1.1.js": {
      "text": [
        "Copyright Mathias Bynens <https://mathiasbynens.be/>"
      ],
      "license": "MIT",
      "projectURL": "https://github.com/mathiasbynens/he",
      "notes": "Used for HTML entity parsing in simulations related to RichText or other uses",
      "licenseText": [
        "Copyright Mathias Bynens <https://mathiasbynens.be/>",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining",
        "a copy of this software and associated documentation files (the",
        "\"Software\"), to deal in the Software without restriction, including",
        "without limitation the rights to use, copy, modify, merge, publish,",
        "distribute, sublicense, and/or sell copies of the Software, and to",
        "permit persons to whom the Software is furnished to do so, subject to",
        "the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be",
        "included in all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,",
        "EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF",
        "MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND",
        "NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE",
        "LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION",
        "OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION",
        "WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
        ""
      ]
    },
    "himalaya-0.2.7.js": {
      "text": [
        "Copyright (c) 2015, Chris Andrejewski <christopher.andrejewski@gmail.com>"
      ],
      "license": "ISC License",
      "projectURL": "https://github.com/andrejewski/himalaya",
      "notes": "Used for HTML parsing in simulations, to sanitize/handle rich HTML text",
      "licenseText": [
        "Copyright (c) 2015, Chris Andrejewski <christopher.andrejewski@gmail.com>",
        "",
        "Permission to use, copy, modify, and/or distribute this software for any",
        "purpose with or without fee is hereby granted, provided that the above",
        "copyright notice and this permission notice appear in all copies.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES",
        "WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF",
        "MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR",
        "ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES",
        "WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN",
        "ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF",
        "OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.",
        ""
      ]
    },
    "jama-1.0.2": {
      "text": [
        "a basic linear algebra package for Java."
      ],
      "license": "Public Domain",
      "projectURL": "http://math.nist.gov/javanumerics/jama/",
      "notes": "A derived work (certain ported and modified files) is used in Dot, mainly for matrix decompositions. Used in assorted simulations.",
      "licenseText": [
        "Public Domain",
        "",
        "Copyright Notice This software is a cooperative product of The MathWorks and the National Institute of Standards and Technology (NIST) which has been released to the public domain. ",
        "Neither The MathWorks nor NIST assumes any responsibility whatsoever for its use by other parties, and makes no guarantees, expressed or implied, about its quality, reliability, or any other characteristic."
      ]
    },
    "jquery-2.1.0.js": {
      "text": [
        "Copyright (c) 2005, 2014 jQuery Foundation, Inc. and other contributors",
        "(includes Sizzle.js, http://sizzlejs.com)"
      ],
      "license": "The MIT License",
      "projectURL": "http://jquery.com",
      "notes": "Facilitates interaction with browser DOM elements, mainly used in Scenery",
      "licenseText": [
        "Copyright 2013 jQuery Foundation and other contributors",
        "http://jquery.com/",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining",
        "a copy of this software and associated documentation files (the",
        "\"Software\"), to deal in the Software without restriction, including",
        "without limitation the rights to use, copy, modify, merge, publish,",
        "distribute, sublicense, and/or sell copies of the Software, and to",
        "permit persons to whom the Software is furnished to do so, subject to",
        "the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be",
        "included in all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,",
        "EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF",
        "MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND",
        "NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE",
        "LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION",
        "OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION",
        "WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
      ]
    },
    "lodash-4.17.4.js": {
      "text": [
        "Lodash <https://lodash.com/>",
        "Copyright JS Foundation and other contributors <https://js.foundation/>",
        "Released under MIT license <https://lodash.com/license>",
        "Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>",
        "Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors"
      ],
      "license": "The MIT License",
      "projectURL": "http://lodash.com",
      "notes": "Adds common data structure operations such as sorting, grouping, etc.",
      "licenseText": [
        "Copyright JS Foundation and other contributors <https://js.foundation/>",
        "",
        "Based on Underscore.js, copyright Jeremy Ashkenas,",
        "DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>",
        "",
        "This software consists of voluntary contributions made by many",
        "individuals. For exact contribution history, see the revision history",
        "available at https://github.com/lodash/lodash",
        "",
        "The following license applies to all parts of this software except as",
        "documented below:",
        "",
        "====",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining",
        "a copy of this software and associated documentation files (the",
        "\"Software\"), to deal in the Software without restriction, including",
        "without limitation the rights to use, copy, modify, merge, publish,",
        "distribute, sublicense, and/or sell copies of the Software, and to",
        "permit persons to whom the Software is furnished to do so, subject to",
        "the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be",
        "included in all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,",
        "EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF",
        "MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND",
        "NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE",
        "LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION",
        "OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION",
        "WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
        "",
        "====",
        "",
        "Copyright and related rights for sample code are waived via CC0. Sample",
        "code is defined as all source code displayed within the prose of the",
        "documentation.",
        "",
        "CC0_%20http_/creativecommons.org/publicdomain/zero/1.0/index.html",
        "",
        "====",
        "",
        "Files located in the node_modules and vendor directories are externally",
        "maintained libraries used by this software which have their own",
        "licenses; we recommend you read them, as their terms may differ from the",
        "terms above."
      ]
    },
    "pegjs-0.7.0.js": {
      "text": [
        "Copyright (c) 2010-2012 David Majda"
      ],
      "license": "The MIT License",
      "projectURL": "http://pegjs.majda.cz",
      "notes": "Parser Generator for JavaScript. SVG path parsing in Kite",
      "licenseText": [
        "Copyright (c) 2010-2012 David Majda",
        "",
        "Permission is hereby granted, free of charge, to any person",
        "obtaining a copy of this software and associated documentation",
        "files (the \"Software\"), to deal in the Software without",
        "restriction, including without limitation the rights to use,",
        "copy, modify, merge, publish, distribute, sublicense, and/or sell",
        "copies of the Software, and to permit persons to whom the",
        "Software is furnished to do so, subject to the following",
        "conditions:",
        "",
        "The above copyright notice and this permission notice shall be",
        "included in all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,",
        "EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES",
        "OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND",
        "NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT",
        "HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,",
        "WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING",
        "FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR",
        "OTHER DEALINGS IN THE SOFTWARE."
      ]
    },
    "seedrandom-2.4.2.js": {
      "text": [
        "Copyright 2015 David Bau."
      ],
      "license": "MIT",
      "projectURL": "https://github.com/davidbau/seedrandom",
      "notes": "seeded random number generator for Javascript",
      "licenseText": [
        "Copyright 2015 David Bau.",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated",
        "documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the",
        "rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit",
        "persons to whom the Software is furnished to do so, subject to the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the",
        "Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE",
        "WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR",
        "COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR",
        "OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
      ]
    },
    "text-2.0.12.js": {
      "text": [
        "Copyright (c) 2010-2014, The Dojo Foundation All Rights Reserved."
      ],
      "license": "The MIT License",
      "projectURL": "http://github.com/requirejs/text",
      "notes": "Loads strings to be displayed in the sim, including internationalized strings.",
      "licenseText": [
        "MIT License",
        "-----------",
        "",
        "Copyright (c) 2010-2011, The Dojo Foundation",
        "",
        "Permission is hereby granted, free of charge, to any person obtaining a copy",
        "of this software and associated documentation files (the \"Software\"), to deal",
        "in the Software without restriction, including without limitation the rights",
        "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
        "copies of the Software, and to permit persons to whom the Software is",
        "furnished to do so, subject to the following conditions:",
        "",
        "The above copyright notice and this permission notice shall be included in",
        "all copies or substantial portions of the Software.",
        "",
        "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR",
        "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
        "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
        "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
        "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
        "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN",
        "THE SOFTWARE."
      ]
    },
    "TextEncoderLite-3c9f6f0.js": {
      "text": [
        "AJ ONeal <awesome@coolaj86.com>"
      ],
      "license": "Apache 2.0",
      "projectURL": "https://github.com/coolaj86/TextEncoderLite",
      "notes": "Used for encoding unicode strings to typed arrays, for Scenery foreign object rasterization",
      "licenseText": [
        "",
        "                                 Apache License",
        "                           Version 2.0, January 2011",
        "http://www.apache.org/licenses/",
        "",
        "   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION",
        "",
        "   1. Definitions.",
        "",
        "      \"License\" shall mean the terms and conditions for use, reproduction,",
        "      and distribution as defined by Sections 1 through 9 of this document.",
        "",
        "      \"Licensor\" shall mean the copyright owner or entity authorized by",
        "      the copyright owner that is granting the License.",
        "",
        "      \"Legal Entity\" shall mean the union of the acting entity and all",
        "      other entities that control, are controlled by, or are under common",
        "      control with that entity. For the purposes of this definition,",
        "      \"control\" means (i) the power, direct or indirect, to cause the",
        "      direction or management of such entity, whether by contract or",
        "      otherwise, or (ii) ownership of fifty percent (50%) or more of the",
        "      outstanding shares, or (iii) beneficial ownership of such entity.",
        "",
        "      \"You\" (or \"Your\") shall mean an individual or Legal Entity",
        "      exercising permissions granted by this License.",
        "",
        "      \"Source\" form shall mean the preferred form for making modifications,",
        "      including but not limited to software source code, documentation",
        "      source, and configuration files.",
        "",
        "      \"Object\" form shall mean any form resulting from mechanical",
        "      transformation or translation of a Source form, including but",
        "      not limited to compiled object code, generated documentation,",
        "      and conversions to other media types.",
        "",
        "      \"Work\" shall mean the work of authorship, whether in Source or",
        "      Object form, made available under the License, as indicated by a",
        "      copyright notice that is included in or attached to the work",
        "      (an example is provided in the Appendix below).",
        "",
        "      \"Derivative Works\" shall mean any work, whether in Source or Object",
        "      form, that is based on (or derived from) the Work and for which the",
        "      editorial revisions, annotations, elaborations, or other modifications",
        "      represent, as a whole, an original work of authorship. For the purposes",
        "      of this License, Derivative Works shall not include works that remain",
        "      separable from, or merely link (or bind by name) to the interfaces of,",
        "      the Work and Derivative Works thereof.",
        "",
        "      \"Contribution\" shall mean any work of authorship, including",
        "      the original version of the Work and any modifications or additions",
        "      to that Work or Derivative Works thereof, that is intentionally",
        "      submitted to Licensor for inclusion in the Work by the copyright owner",
        "      or by an individual or Legal Entity authorized to submit on behalf of",
        "      the copyright owner. For the purposes of this definition, \"submitted\"",
        "      means any form of electronic, verbal, or written communication sent",
        "      to the Licensor or its representatives, including but not limited to",
        "      communication on electronic mailing lists, source code control systems,",
        "      and issue tracking systems that are managed by, or on behalf of, the",
        "      Licensor for the purpose of discussing and improving the Work, but",
        "      excluding communication that is conspicuously marked or otherwise",
        "      designated in writing by the copyright owner as \"Not a Contribution.\"",
        "",
        "      \"Contributor\" shall mean Licensor and any individual or Legal Entity",
        "      on behalf of whom a Contribution has been received by Licensor and",
        "      subsequently incorporated within the Work.",
        "",
        "   2. Grant of Copyright License. Subject to the terms and conditions of",
        "      this License, each Contributor hereby grants to You a perpetual,",
        "      worldwide, non-exclusive, no-charge, royalty-free, irrevocable",
        "      copyright license to reproduce, prepare Derivative Works of,",
        "      publicly display, publicly perform, sublicense, and distribute the",
        "      Work and such Derivative Works in Source or Object form.",
        "",
        "   3. Grant of Patent License. Subject to the terms and conditions of",
        "      this License, each Contributor hereby grants to You a perpetual,",
        "      worldwide, non-exclusive, no-charge, royalty-free, irrevocable",
        "      (except as stated in this section) patent license to make, have made,",
        "      use, offer to sell, sell, import, and otherwise transfer the Work,",
        "      where such license applies only to those patent claims licensable",
        "      by such Contributor that are necessarily infringed by their",
        "      Contribution(s) alone or by combination of their Contribution(s)",
        "      with the Work to which such Contribution(s) was submitted. If You",
        "      institute patent litigation against any entity (including a",
        "      cross-claim or counterclaim in a lawsuit) alleging that the Work",
        "      or a Contribution incorporated within the Work constitutes direct",
        "      or contributory patent infringement, then any patent licenses",
        "      granted to You under this License for that Work shall terminate",
        "      as of the date such litigation is filed.",
        "",
        "   4. Redistribution. You may reproduce and distribute copies of the",
        "      Work or Derivative Works thereof in any medium, with or without",
        "      modifications, and in Source or Object form, provided that You",
        "      meet the following conditions:",
        "",
        "      (a) You must give any other recipients of the Work or",
        "          Derivative Works a copy of this License; and",
        "",
        "      (b) You must cause any modified files to carry prominent notices",
        "          stating that You changed the files; and",
        "",
        "      (c) You must retain, in the Source form of any Derivative Works",
        "          that You distribute, all copyright, patent, trademark, and",
        "          attribution notices from the Source form of the Work,",
        "          excluding those notices that do not pertain to any part of",
        "          the Derivative Works; and",
        "",
        "      (d) If the Work includes a \"NOTICE\" text file as part of its",
        "          distribution, then any Derivative Works that You distribute must",
        "          include a readable copy of the attribution notices contained",
        "          within such NOTICE file, excluding those notices that do not",
        "          pertain to any part of the Derivative Works, in at least one",
        "          of the following places: within a NOTICE text file distributed",
        "          as part of the Derivative Works; within the Source form or",
        "          documentation, if provided along with the Derivative Works; or,",
        "          within a display generated by the Derivative Works, if and",
        "          wherever such third-party notices normally appear. The contents",
        "          of the NOTICE file are for informational purposes only and",
        "          do not modify the License. You may add Your own attribution",
        "          notices within Derivative Works that You distribute, alongside",
        "          or as an addendum to the NOTICE text from the Work, provided",
        "          that such additional attribution notices cannot be construed",
        "          as modifying the License.",
        "",
        "      You may add Your own copyright statement to Your modifications and",
        "      may provide additional or different license terms and conditions",
        "      for use, reproduction, or distribution of Your modifications, or",
        "      for any such Derivative Works as a whole, provided Your use,",
        "      reproduction, and distribution of the Work otherwise complies with",
        "      the conditions stated in this License.",
        "",
        "   5. Submission of Contributions. Unless You explicitly state otherwise,",
        "      any Contribution intentionally submitted for inclusion in the Work",
        "      by You to the Licensor shall be under the terms and conditions of",
        "      this License, without any additional terms or conditions.",
        "      Notwithstanding the above, nothing herein shall supersede or modify",
        "      the terms of any separate license agreement you may have executed",
        "      with Licensor regarding such Contributions.",
        "",
        "   6. Trademarks. This License does not grant permission to use the trade",
        "      names, trademarks, service marks, or product names of the Licensor,",
        "      except as required for reasonable and customary use in describing the",
        "      origin of the Work and reproducing the content of the NOTICE file.",
        "",
        "   7. Disclaimer of Warranty. Unless required by applicable law or",
        "      agreed to in writing, Licensor provides the Work (and each",
        "      Contributor provides its Contributions) on an \"AS IS\" BASIS,",
        "      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or",
        "      implied, including, without limitation, any warranties or conditions",
        "      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A",
        "      PARTICULAR PURPOSE. You are solely responsible for determining the",
        "      appropriateness of using or redistributing the Work and assume any",
        "      risks associated with Your exercise of permissions under this License.",
        "",
        "   8. Limitation of Liability. In no event and under no legal theory,",
        "      whether in tort (including negligence), contract, or otherwise,",
        "      unless required by applicable law (such as deliberate and grossly",
        "      negligent acts) or agreed to in writing, shall any Contributor be",
        "      liable to You for damages, including any direct, indirect, special,",
        "      incidental, or consequential damages of any character arising as a",
        "      result of this License or out of the use or inability to use the",
        "      Work (including but not limited to damages for loss of goodwill,",
        "      work stoppage, computer failure or malfunction, or any and all",
        "      other commercial damages or losses), even if such Contributor",
        "      has been advised of the possibility of such damages.",
        "",
        "   9. Accepting Warranty or Additional Liability. While redistributing",
        "      the Work or Derivative Works thereof, You may choose to offer,",
        "      and charge a fee for, acceptance of support, warranty, indemnity,",
        "      or other liability obligations and/or rights consistent with this",
        "      License. However, in accepting such obligations, You may act only",
        "      on Your own behalf and on Your sole responsibility, not on behalf",
        "      of any other Contributor, and only if You agree to indemnify,",
        "      defend, and hold each Contributor harmless for any liability",
        "      incurred by, or claims asserted against, such Contributor by reason",
        "      of your accepting any such warranty or additional liability.",
        "",
        "   END OF TERMS AND CONDITIONS",
        "",
        "   APPENDIX: How to apply the Apache License to your work.",
        "",
        "      To apply the Apache License to your work, attach the following",
        "      boilerplate notice, with the fields enclosed by brackets \"[]\"",
        "      replaced with your own identifying information. (Don't include",
        "      the brackets!)  The text should be enclosed in the appropriate",
        "      comment syntax for the file format. We also recommend that a",
        "      file or class name and description of purpose be included on the",
        "      same \"printed page\" as the copyright notice for easier",
        "      identification within third-party archives.",
        "",
        "   Copyright [yyyy] [name of copyright owner]",
        "",
        "   Licensed under the Apache License, Version 2.0 (the \"License\");",
        "   you may not use this file except in compliance with the License.",
        "   You may obtain a copy of the License at",
        "",
        "       http://www.apache.org/licenses/LICENSE-2.0",
        "",
        "   Unless required by applicable law or agreed to in writing, software",
        "   distributed under the License is distributed on an \"AS IS\" BASIS,",
        "   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.",
        "   See the License for the specific language governing permissions and",
        "   limitations under the License.",
        ""
      ]
    }
  },
  "images": {
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_31.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_1.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_10.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_11.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_12.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_13.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_14.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_15.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_16.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_17.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_18.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_19.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_2.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_20.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_21.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_22.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_23.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_24.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_25.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_26.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_27.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_28.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_29.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_3.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_30.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_4.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_5.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_6.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_7.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_8.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_9.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_0.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_31.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_1.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_10.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_11.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_12.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_13.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_14.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_15.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_16.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_17.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_18.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_19.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_2.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_20.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_21.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_22.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_23.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_24.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_25.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_26.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_27.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_28.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_29.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_3.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_30.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_4.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_5.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_6.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_7.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_8.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_9.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_31.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_1.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_10.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_11.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_12.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_13.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_14.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_15.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_16.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_17.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_18.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_19.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_2.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_20.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_21.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_22.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_23.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_24.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_25.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_26.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_27.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_28.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_29.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_3.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_30.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_4.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_5.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_6.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_7.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_8.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_pull_atomic_9.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Cheryl McCutchan"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_atomic_0.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_31.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_1.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_10.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_11.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_12.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_13.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_14.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_15.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_16.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_17.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_18.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_19.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_2.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_20.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_21.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_22.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_23.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_24.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_25.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_26.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_27.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_28.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_29.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_3.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_30.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_4.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_5.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_6.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_7.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_8.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "INVERSE_SQUARE_LAW_COMMON/figure_push_atomic_9.png": {
      "text": [
        "Copyright 2002-2017 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Mariah Hermsmeyer"
    },
    "COULOMBS_LAW/atomic_scale_screen_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "atomic_scale_screen_icon.png created by Cheryl McCutchan"
    },
    "COULOMBS_LAW/atomic_scale_screen_icon_navbar.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "atomic_scale_screen_icon_navbar.png created by Cheryl McCutchan"
    },
    "COULOMBS_LAW/macro_scale_screen_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "macro_scale_screen_icon.png created by Amy Rouinfar"
    },
    "COULOMBS_LAW/macro_scale_screen_icon_navbar.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "macro_scale_screen_icon_navbar.png created by Amy Rouinfar"
    },
    "JOIST/keyboard-icon.png": {
      "text": [
        "Copyright 2016 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Amy Rouinfar based on original icon from Font Awesome"
    },
    "JOIST/keyboard-icon-on-white.png": {
      "text": [
        "Copyright 2016 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Amy Rouinfar based on original icon from Font Awesome"
    },
    "BRAND/logo.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": ""
    },
    "BRAND/logo-on-white.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": ""
    }
  },
  "sounds": {
    "TAMBO/empty_apartment_bedroom_06_resampled.mp3": {
      "text": [
        "obtained from www.openairlib.net"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "Public Domain Creative Commons",
      "notes": "downloaded from http://www.openairlib.net/auralizationdb/content/empty-apartment-bedroom, resampled to 44.1 kHz"
    }
  }
};
// ### END THIRD PARTY LICENSE ENTRIES ###
window.phet.chipper.dependencies = {
  "comment": "# coulombs-law 1.0.11 Wed Sep 22 2021 23:37:20 GMT-0600 (Mountain Daylight Time)",
  "assert": {
    "sha": "928741cfc8fe804334d5b35292140314511f8678",
    "branch": "HEAD"
  },
  "axon": {
    "sha": "7751fab50cc37447a5603b50d776cc267bd437ac",
    "branch": "HEAD"
  },
  "brand": {
    "sha": "0682b96493639aa7576a21310e701c874f435f54",
    "branch": "HEAD"
  },
  "chipper": {
    "sha": "876dae40f067f4e16d936aaa4319a182d820a737",
    "branch": "HEAD"
  },
  "coulombs-law": {
    "sha": "06552ecc20559e6c47ef50108d2af4104d226443",
    "branch": "HEAD"
  },
  "dot": {
    "sha": "dcccfddd20aa5200bc2d8558b47c40a5d2510d5e",
    "branch": "HEAD"
  },
  "inverse-square-law-common": {
    "sha": "180e1bb6c8254db88a46bd4f55616458da241fbe",
    "branch": "HEAD"
  },
  "joist": {
    "sha": "e38b0ce80dcfd495d7fff1c052eb25e5dd688f0b",
    "branch": "HEAD"
  },
  "kite": {
    "sha": "380cef530ae6a8ae4aa644ff4f09baf85326ad9f",
    "branch": "HEAD"
  },
  "phet-core": {
    "sha": "3db3458b43b71f4dead23de1c4c693df82db3e13",
    "branch": "HEAD"
  },
  "phet-io": {
    "sha": "a7436d70e1671c0a12e007356b9a4c8d42e6e5b3",
    "branch": "HEAD"
  },
  "phet-io-wrappers": {
    "sha": "0a4a3153723d7d1c853b77dae395803c905da1ec",
    "branch": "HEAD"
  },
  "phetcommon": {
    "sha": "6751e1fb4698fc715fed490ea83d64d281c3f4ad",
    "branch": "HEAD"
  },
  "phetmarks": {
    "sha": "5ea3e608ca6a6f2d04c84adb539a8b029cbf6580",
    "branch": "HEAD"
  },
  "query-string-machine": {
    "sha": "9ae63aab514937ff2119f5844c1da37db0ba49d5",
    "branch": "HEAD"
  },
  "scenery": {
    "sha": "5eab17469afddcae276c4dd5b3dca3baa876a541",
    "branch": "HEAD"
  },
  "scenery-phet": {
    "sha": "33ce1272a641fd3ee2bd2617a166032a37bef429",
    "branch": "HEAD"
  },
  "sherpa": {
    "sha": "0989d371163d6f63b86d64735d192297d75b23f2",
    "branch": "HEAD"
  },
  "sun": {
    "sha": "34fa39fe1e557d724b54183c69d5a8c952f57264",
    "branch": "HEAD"
  },
  "tambo": {
    "sha": "abe0693baa072316454e38be7d6ec1e445e7c482",
    "branch": "HEAD"
  },
  "tandem": {
    "sha": "f9cfcc67c13c21c30b1787fe628b0def4c09be58",
    "branch": "HEAD"
  }
};
window.phet.chipper.strings = {"zh_CN":{"INVERSE_SQUARE_LAW_COMMON/forceOnObjectByOtherObjectPattern":"‪{{thisObject}} 受到 {{otherObject}} 的力‬","INVERSE_SQUARE_LAW_COMMON/forceOnObjectByOtherObjectWithUnitsPattern":"‪{{thisObject}} 受到 {{otherObject}} 的力 = {{value}} 牛‬","INVERSE_SQUARE_LAW_COMMON/pattern_0value_1units":"‪{{value}} {{units}}‬","INVERSE_SQUARE_LAW_COMMON/units.centimeters":"‪厘米‬","SCENERY_PHET/ResetAllButton.name":"‪Reset All‬","COULOMBS_LAW/charge1":"‪电荷1‬","COULOMBS_LAW/charge2":"‪电荷2‬","INVERSE_SQUARE_LAW_COMMON/forceValues":"‪力的大小‬","COULOMBS_LAW/scientificNotation":"‪科学记数法‬","COULOMBS_LAW/charge1Abbreviated":"‪q<sub>1</sub>‬","COULOMBS_LAW/charge2Abbreviated":"‪q<sub>2</sub>‬","COULOMBS_LAW/pmScale":"‪1 皮米(pm) = 1 &times; 10<sup>-12</sup> 米‬","COULOMBS_LAW/units.atomicLegendScale":"‪10 皮米‬","COULOMBS_LAW/units.atomicUnits":"‪元电荷‬","INVERSE_SQUARE_LAW_COMMON/units.picometers":"‪皮米‬","COULOMBS_LAW/screen.atomicScale":"‪原子尺度‬","JOIST/options.title":"‪选项‬","JOIST/projectorMode":"‪投影模式‬","SCENERY_PHET/key.end":"‪End‬","SCENERY_PHET/key.esc":"‪Esc‬","SCENERY_PHET/key.pageDown":"‪Pg Dn‬","SCENERY_PHET/key.pageUp":"‪Pg Up‬","SCENERY_PHET/key.shift":"‪Shift‬","SCENERY_PHET/keyboardHelpDialog.or":"‪或者‬","SCENERY_PHET/key.space":"‪空格‬","SCENERY_PHET/key.tab":"‪Tab‬","SCENERY_PHET/keyboardHelpDialog.exitADialog":"‪退出对话‬","SCENERY_PHET/keyboardHelpDialog.basicActions":"‪基本操作‬","SCENERY_PHET/keyboardHelpDialog.moveBetweenItemsInAGroup":"‪移到组内物体‬","SCENERY_PHET/keyboardHelpDialog.moveToNextItemOrGroup":"‪下一个物体或组合‬","SCENERY_PHET/keyboardHelpDialog.moveToNextItem":"‪下一个物体‬","SCENERY_PHET/keyboardHelpDialog.moveToPreviousItemOrGroup":"‪上一个物体或组合‬","SCENERY_PHET/keyboardHelpDialog.moveToPreviousItem":"‪上一个物体‬","SCENERY_PHET/keyboardHelpDialog.pressButtons":"‪按下按钮‬","SCENERY_PHET/key.home":"‪Home‬","COULOMBS_LAW/adjustAmountLabel":"‪改变数量‬","COULOMBS_LAW/adjustInLargerStepsLabel":"‪更大步长‬","COULOMBS_LAW/chargeAmountHeading":"‪电荷量‬","COULOMBS_LAW/chargePositionsHeading":"‪电荷位置‬","COULOMBS_LAW/jumpLeftLabel":"‪向左‬","COULOMBS_LAW/jumpRightLabel":"‪向右‬","COULOMBS_LAW/jumpToMaximumLabel":"‪最大‬","COULOMBS_LAW/jumpToMinimumLabel":"‪最小‬","COULOMBS_LAW/moveChargesLabel":"‪移动电荷‬","COULOMBS_LAW/moveInLargerStepsLabel":"‪增加步长‬","COULOMBS_LAW/moveInSmallerStepsLabel":"‪减小步长‬","COULOMBS_LAW/moveRulerHeading":"‪移动标尺‬","COULOMBS_LAW/moveRulerLabel":"‪移动标尺‬","COULOMBS_LAW/units.macroLegendScale":"‪1 厘米‬","COULOMBS_LAW/units.microcoulombs":"‪微库 (μC)‬","COULOMBS_LAW/screen.macroScale":"‪宏观尺度‬","JOIST/termsPrivacyAndLicensing":"‪条款,隐私&授权‬","JOIST/translation.credits.link":"‪翻译组‬","JOIST/thirdParty.credits.link":"‪第三方协助‬","JOIST/keyboardShortcuts.title":"‪快捷键‬","JOIST/keyboardShortcuts.toGetStarted":"‪开始‬","JOIST/credits.contributors":"‪投稿者:{0}‬","JOIST/credits.graphicArts":"‪美工设计: {0}‬","JOIST/credits.leadDesign":"‪首席设计: {0}‬","JOIST/credits.qualityAssurance":"‪品质保证: {0}‬","JOIST/credits.softwareDevelopment":"‪软件开发: {0}‬","JOIST/credits.soundDesign":"‪声音设计：{0}‬","JOIST/credits.team":"‪团队: {0}‬","JOIST/credits.thanks":"‪致谢‬","JOIST/credits.title":"‪制作者‬","JOIST/credits.translation":"‪翻译‬","JOIST/updates.checking":"‪正在检查更新……‬","JOIST/updates.getUpdate":"‪获取更新…‬","JOIST/updates.newVersionAvailable":"‪有一个新的版本可用: {0}‬","JOIST/updates.noThanks":"‪不了谢谢‬","JOIST/updates.offline":"‪无法检查更新‬","JOIST/updates.outOfDate":"‪新版本可用‬","JOIST/updates.upToDate":"‪已经是最新版本‬","JOIST/updates.yourCurrentVersion":"‪当前版本: {0}‬","JOIST/versionPattern":"‪版本 {0}‬","JOIST/menuItem.about":"‪关于……‬","JOIST/menuItem.enhancedSound":"‪增强声‬","JOIST/menuItem.fullscreen":"‪全屏‬","JOIST/menuItem.getUpdate":"‪检查更新……‬","JOIST/menuItem.mailInputEventsLog":"‪邮件输入事件日志‬","JOIST/menuItem.options":"‪选项…‬","JOIST/menuItem.outputInputEventsLog":"‪输出输入事件日志‬","JOIST/menuItem.phetWebsite":"‪PhET 网站…‬","JOIST/menuItem.reportAProblem":"‪报告问题……‬","JOIST/menuItem.screenshot":"‪屏幕截图‬","JOIST/menuItem.submitInputEventsLog":"‪提交输入事件日志‬","JOIST/simTitleWithScreenNamePattern":"‪{{simName}} — {{screenName}}‬","COULOMBS_LAW/coulombs-law.title":"‪库仑定律‬"}};
window.phet.chipper.isDebugBuild = false;
