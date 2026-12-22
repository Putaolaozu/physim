window.phet = {};
  window.phet.chipper = {};
  window.phet.chipper.project = 'build-an-atom';
  window.phet.chipper.version = '1.6.17';
  window.phet.chipper.buildTimestamp = '2021-09-23 04:25:46 UTC';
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
    "BUILD_AN_ATOM/scale.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Sharon Siman-Tov"
    },
    "BUILD_AN_ATOM/atom_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Sharon Siman-Tov"
    },
    "BUILD_AN_ATOM/atom_icon_small.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "BUILD_AN_ATOM/mass_charge_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "BUILD_AN_ATOM/periodic_table_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "BUILD_AN_ATOM/question_mark_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "BUILD_AN_ATOM/symbol_question_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "BUILD_AN_ATOM/game_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Sharon Siman-Tov"
    },
    "BUILD_AN_ATOM/game_icon_small.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco and Sharon Siman-Tov"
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
    "BUILD_AN_ATOM/element_icon.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by Sharon Siman-Tov"
    },
    "BUILD_AN_ATOM/element_icon_small.png": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco and Sharon Siman-Tov"
    }
  },
  "audio": {
    "VIBE/empty.mp3": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "required for iOS+Safari workaround, see Sound.js"
    },
    "VEGAS/ding.mp3": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "VEGAS/ding.ogg": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "VEGAS/boing.mp3": {
      "text": [
        "Public Domain"
      ],
      "projectURL": "http://freesound.org",
      "license": "Public Domain",
      "notes": "Creative Commons 0 license, modified by John B"
    },
    "VEGAS/boing.ogg": {
      "text": [
        "Public Domain"
      ],
      "projectURL": "http://freesound.org",
      "license": "Public Domain",
      "notes": "Creative Commons 0 license, modified by John B"
    },
    "VEGAS/trumpet.mp3": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "VEGAS/trumpet.ogg": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by John Blanco"
    },
    "VEGAS/cheer.mp3": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by the PhET Team"
    },
    "VEGAS/cheer.ogg": {
      "text": [
        "Copyright 2002-2015 University of Colorado Boulder"
      ],
      "projectURL": "http://phet.colorado.edu",
      "license": "contact phethelp@colorado.edu",
      "notes": "created by the PhET Team"
    }
  }
};
  // ### END THIRD PARTY LICENSE ENTRIES ###
  window.phet.chipper.dependencies = {
  "comment": "# build-an-atom 1.6.17 Wed Sep 22 2021 22:25:45 GMT-0600 (Mountain Daylight Time)",
  "assert": {
    "sha": "5c3f92048a9c2ffd6df8ede54fd64f1f7a7e4ef2",
    "branch": "HEAD"
  },
  "axon": {
    "sha": "fd28f6a09e20467383bd261e423eb34faa7e2a3a",
    "branch": "HEAD"
  },
  "babel": {
    "sha": "c54f59fac0b09c3d3cd4987700efd52440b183a8",
    "branch": "master"
  },
  "brand": {
    "sha": "87aad2110d0f32cf9198de430cde044a599593c5",
    "branch": "HEAD"
  },
  "build-an-atom": {
    "sha": "de086ad1fda4a9746b7bd18d8f0136923def9446",
    "branch": "HEAD"
  },
  "chipper": {
    "sha": "ab4b81620743fd1270d8958f5f971cab917e8959",
    "branch": "HEAD"
  },
  "dot": {
    "sha": "f7d9de8b5650a10126d3f8755a98cf64a0acc93c",
    "branch": "HEAD"
  },
  "joist": {
    "sha": "a8b1350d5fbade5aae0d29f9668168dd0efc9e1e",
    "branch": "HEAD"
  },
  "kite": {
    "sha": "41ac3b7a27f0313bcafb9eb0fde1c1860a5c2cc6",
    "branch": "HEAD"
  },
  "phet-core": {
    "sha": "461e373526f826064d715cdee8545a1460c3d969",
    "branch": "HEAD"
  },
  "phetcommon": {
    "sha": "3d5edf711aa0a9dfde3cd0ac567d41fc9ee575b0",
    "branch": "HEAD"
  },
  "phetmarks": {
    "sha": "6b33d85cec84c8a1f0040e4ee530f15be9475203",
    "branch": "HEAD"
  },
  "query-string-machine": {
    "sha": "c74e454ec68033a9546b8181d4d962eb8ceef81f",
    "branch": "HEAD"
  },
  "scenery": {
    "sha": "f47aadf9b976fed32b103ba4dd000d2b0c671bc7",
    "branch": "HEAD"
  },
  "scenery-phet": {
    "sha": "fe539936572e652129785b4c815bc6c1c5283df4",
    "branch": "HEAD"
  },
  "sherpa": {
    "sha": "f1937ecb1c2fd45be748815eddeb89ff6a7ad537",
    "branch": "HEAD"
  },
  "shred": {
    "sha": "fc19ce5e9cb58ccd057c8644795ed70d0745a178",
    "branch": "HEAD"
  },
  "sun": {
    "sha": "e1d62999cacb686393a8338d5dda4e19f5160ba4",
    "branch": "HEAD"
  },
  "tandem": {
    "sha": "29cd4f635cd74ace76ffabc575ab92bef491b680",
    "branch": "HEAD"
  },
  "vegas": {
    "sha": "d5f8b3d193019827615dd445f8a2219c1493ebd1",
    "branch": "HEAD"
  },
  "vibe": {
    "sha": "6833849cc1fa836d566b60f02539472d5acc155e",
    "branch": "HEAD"
  }
};
  window.phet.chipper.strings = {"zh_CN":{"SHRED/hydrogen":"‪氢‬","SHRED/helium":"‪氦‬","SHRED/lithium":"‪锂‬","SHRED/beryllium":"‪铍‬","SHRED/boron":"‪硼‬","SHRED/carbon":"‪碳‬","SHRED/nitrogen":"‪氮‬","SHRED/oxygen":"‪氧‬","SHRED/fluorine":"‪氟‬","SHRED/neon":"‪氖‬","SHRED/sodium":"‪钠‬","SHRED/magnesium":"‪镁‬","SHRED/aluminum":"‪铝‬","SHRED/silicon":"‪硅‬","SHRED/phosphorus":"‪磷‬","SHRED/sulfur":"‪硫磺‬","SHRED/chlorine":"‪氯‬","SHRED/argon":"‪氩‬","SHRED/potassium":"‪Potassium‬","SHRED/calcium":"‪Calcium‬","SHRED/scandium":"‪Scandium‬","SHRED/titanium":"‪Titanium‬","SHRED/vanadium":"‪Vanadium‬","SHRED/chromium":"‪Chromium‬","SHRED/manganese":"‪Manganese‬","SHRED/iron":"‪Iron‬","SHRED/cobalt":"‪Cobalt‬","SHRED/nickel":"‪Nickel‬","SHRED/copper":"‪Copper‬","SHRED/zinc":"‪Zinc‬","SHRED/gallium":"‪Gallium‬","SHRED/germanium":"‪Germanium‬","SHRED/arsenic":"‪Arsenic‬","SHRED/selenium":"‪Selenium‬","SHRED/bromine":"‪Bromine‬","SHRED/krypton":"‪Krypton‬","SHRED/rubidium":"‪Rubidium‬","SHRED/strontium":"‪Strontium‬","SHRED/yttrium":"‪Yttrium‬","SHRED/zirconium":"‪Zirconium‬","SHRED/niobium":"‪Niobium‬","SHRED/molybdenum":"‪Molybdenum‬","SHRED/technetium":"‪Technetium‬","SHRED/ruthenium":"‪Ruthenium‬","SHRED/rhodium":"‪Rhodium‬","SHRED/palladium":"‪Palladium‬","SHRED/silver":"‪Silver‬","SHRED/cadmium":"‪Cadmium‬","SHRED/indium":"‪Indium‬","SHRED/tin":"‪Tin‬","SHRED/antimony":"‪Antimony‬","SHRED/tellurium":"‪Tellurium‬","SHRED/iodine":"‪Iodine‬","SHRED/xenon":"‪Xenon‬","SHRED/cesium":"‪Cesium‬","SHRED/barium":"‪Barium‬","SHRED/lanthanum":"‪Lanthanum‬","SHRED/cerium":"‪Cerium‬","SHRED/praseodymium":"‪Praseodymium‬","SHRED/neodymium":"‪Neodymium‬","SHRED/promethium":"‪Promethium‬","SHRED/samarium":"‪Samarium‬","SHRED/europium":"‪Europium‬","SHRED/gadolinium":"‪Gadolinium‬","SHRED/terbium":"‪Terbium‬","SHRED/dysprosium":"‪Dysprosium‬","SHRED/holmium":"‪Holmium‬","SHRED/erbium":"‪Erbium‬","SHRED/thulium":"‪Thulium‬","SHRED/ytterbium":"‪Ytterbium‬","SHRED/lutetium":"‪Lutetium‬","SHRED/hafnium":"‪Hafnium‬","SHRED/tantalum":"‪Tantalum‬","SHRED/tungsten":"‪Tungsten‬","SHRED/rhenium":"‪Rhenium‬","SHRED/osmium":"‪Osmium‬","SHRED/iridium":"‪Iridium‬","SHRED/platinum":"‪Platinum‬","SHRED/gold":"‪Gold‬","SHRED/mercury":"‪Mercury‬","SHRED/thallium":"‪Thallium‬","SHRED/lead":"‪Lead‬","SHRED/bismuth":"‪Bismuth‬","SHRED/polonium":"‪Polonium‬","SHRED/astatine":"‪Astatine‬","SHRED/radon":"‪Radon‬","SHRED/francium":"‪Francium‬","SHRED/radium":"‪Radium‬","SHRED/actinium":"‪Actinium‬","SHRED/thorium":"‪Thorium‬","SHRED/protactinium":"‪Protactinium‬","SHRED/uranium":"‪Uranium‬","SHRED/neptunium":"‪Neptunium‬","SHRED/plutonium":"‪Plutonium‬","SHRED/americium":"‪Americium‬","SHRED/curium":"‪Curium‬","SHRED/berkelium":"‪Berkelium‬","SHRED/californium":"‪Californium‬","SHRED/einsteinium":"‪Einsteinium‬","SHRED/fermium":"‪Fermium‬","SHRED/mendelevium":"‪Mendelevium‬","SHRED/nobelium":"‪Nobelium‬","SHRED/lawrencium":"‪Lawrencium‬","SHRED/rutherfordium":"‪Rutherfordium‬","SHRED/dubnium":"‪Dubnium‬","SHRED/seaborgium":"‪Seaborgium‬","SHRED/bohrium":"‪Bohrium‬","SHRED/hassium":"‪Hassium‬","SHRED/meitnerium":"‪Meitnerium‬","SHRED/darmstadtium":"‪Darmstadtium‬","SHRED/roentgenium":"‪Roentgenium‬","SHRED/ununbium":"‪Ununbium‬","SHRED/ununtrium":"‪Ununtrium‬","SHRED/flerovium":"‪Flerovium‬","SHRED/ununpentium":"‪Ununpentium‬","SHRED/livermorium":"‪Livermorium‬","SHRED/ununseptium":"‪Ununseptium‬","SHRED/ununoctium":"‪Ununoctium‬","SHRED/minusSignIon":"‪- Ion‬","SHRED/neutralAtom":"‪中性原子‬","SHRED/positiveSignIon":"‪+ Ion‬","SHRED/stable":"‪稳定的‬","SHRED/unstable":"‪不稳定的‬","SHRED/protonsColon":"‪质子‬","SHRED/neutronsColon":"‪中子‬","SHRED/electronsColon":"‪电子‬","SCENERY_PHET/ResetAllButton.name":"‪Reset All‬","BUILD_AN_ATOM/element":"‪元素‬","BUILD_AN_ATOM/neutralSlashIon":"‪显示中性/离子‬","BUILD_AN_ATOM/stableSlashUnstable":"‪显示稳定/不稳定性‬","BUILD_AN_ATOM/show":"‪显示‬","BUILD_AN_ATOM/orbits":"‪电子轨道‬","BUILD_AN_ATOM/cloud":"‪电子云‬","BUILD_AN_ATOM/model":"‪模型：‬","BUILD_AN_ATOM/protons":"‪质子‬","BUILD_AN_ATOM/neutrons":"‪中子‬","BUILD_AN_ATOM/electrons":"‪电子‬","BUILD_AN_ATOM/massNumber":"‪质量数‬","BUILD_AN_ATOM/netCharge":"‪电荷‬","BUILD_AN_ATOM/atom":"‪建立原子‬","BUILD_AN_ATOM/protonsColonPattern":"‪质子: {0}‬","BUILD_AN_ATOM/neutronsColonPattern":"‪中子: {0}‬","BUILD_AN_ATOM/electronsColonPattern":"‪电子: {0}‬","VEGAS/check":"‪检查‬","VEGAS/tryAgain":"‪再试一次‬","VEGAS/showAnswer":"‪显示答案‬","VEGAS/next":"‪下一步‬","BUILD_AN_ATOM/whatIsTheTotalCharge":"‪总电荷数是多少？‬","BUILD_AN_ATOM/findTheElement":"‪发现新元素‬","BUILD_AN_ATOM/ion":"‪离子‬","BUILD_AN_ATOM/neutralAtom":"‪中性原子‬","BUILD_AN_ATOM/isIt":"‪它是：‬","BUILD_AN_ATOM/whatIsTheMassNumber":"‪质量数是什么？‬","BUILD_AN_ATOM/protonsColon":"‪质子：‬","BUILD_AN_ATOM/neutronsColon":"‪中子：‬","BUILD_AN_ATOM/electronsColon":"‪电子‬","VEGAS/pattern.0hours.1minutes.2seconds":"‪{0}:{1}:{2}‬","VEGAS/pattern.0minutes.1seconds":"‪{0}:{1}‬","VEGAS/keepTrying":"‪继续努力‬","VEGAS/good":"‪很好！‬","VEGAS/great":"‪太好了！‬","VEGAS/excellent":"‪完美！‬","VEGAS/label.score.max":"‪得分: {0} 总分 {1}‬","VEGAS/label.time":"‪时间: {0}‬","VEGAS/yourNewBest":"‪(你最新最棒的!)‬","VEGAS/pattern.0yourBest":"‪(你最好的: {0})‬","VEGAS/continue":"‪继续‬","VEGAS/label.level":"‪等级: {0}‬","VEGAS/startOver":"‪重新开始‬","VEGAS/label.scorePattern":"‪得分: {0}‬","VEGAS/pattern.0challenge.1max":"‪挑战 {0} / {1}‬","BUILD_AN_ATOM/chooseYourGame":"‪选择你的游戏！‬","BUILD_AN_ATOM/game":"‪比赛‬","JOIST/options.title":"‪选项‬","BUILD_AN_ATOM/highContrastParticles":"‪High Contrast Particles‬","JOIST/credits.title":"‪制作者‬","JOIST/credits.leadDesign":"‪首席设计: {0}‬","JOIST/credits.softwareDevelopment":"‪软件开发: {0}‬","JOIST/credits.team":"‪团队: {0}‬","JOIST/credits.contributors":"‪投稿者:{0}‬","JOIST/credits.qualityAssurance":"‪品质保证: {0}‬","JOIST/credits.graphicArts":"‪美工设计: {0}‬","JOIST/credits.translation":"‪翻译‬","JOIST/credits.thanks":"‪致谢‬","JOIST/termsPrivacyAndLicensing":"‪条款,隐私&授权‬","JOIST/translation.credits.link":"‪翻译组‬","JOIST/thirdParty.credits.link":"‪第三方协助‬","JOIST/updates.upToDate":"‪已经是最新版本‬","JOIST/updates.outOfDate":"‪新版本可用‬","JOIST/updates.checking":"‪正在检查更新……‬","JOIST/updates.offline":"‪无法检查更新‬","JOIST/updates.newVersionAvailable":"‪有一个新的版本可用: {0}‬","JOIST/updates.yourCurrentVersion":"‪当前版本: {0}‬","JOIST/updates.getUpdate":"‪获取更新…‬","JOIST/updates.noThanks":"‪不了谢谢‬","JOIST/versionPattern":"‪版本 {0}‬","JOIST/menuItem.options":"‪选项…‬","JOIST/menuItem.about":"‪关于……‬","JOIST/menuItem.mailInputEventsLog":"‪邮件输入事件日志‬","JOIST/menuItem.outputInputEventsLog":"‪输出输入事件日志‬","JOIST/menuItem.phetWebsite":"‪PhET 网站…‬","JOIST/menuItem.reportAProblem":"‪报告问题……‬","JOIST/menuItem.screenshot":"‪屏幕截图‬","JOIST/menuItem.fullscreen":"‪全屏‬","JOIST/menuItem.getUpdate":"‪检查更新……‬","JOIST/menuItem.submitInputEventsLog":"‪提交输入事件日志‬","JOIST/keyboardShortcuts.title":"‪快捷键‬","BUILD_AN_ATOM/symbol":"‪元素符号‬","BUILD_AN_ATOM/build-an-atom.title":"‪原子模型‬"}};
