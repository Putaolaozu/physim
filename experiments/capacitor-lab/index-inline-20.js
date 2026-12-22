(function() {
    var stringOverrides = JSON.parse( phet.chipper.queryParameters.strings || '{}' );

    var stringTest = ( typeof window !== 'undefined' && window.phet.chipper.queryParameters.stringTest ) ?
                     window.phet.chipper.queryParameters.stringTest :
                     null;

    window.phet.chipper.strings.get = function( key ) {
      // Get a list of locales in the order they should be searched
      var fallbackLocales = [ phet.chipper.locale ];
      var specificLocaleData = phet.chipper.localeData[ phet.chipper.locale ];
      if ( specificLocaleData && specificLocaleData.fallbackLocales ) {
        specificLocaleData.fallbackLocales.forEach( function( fallbackLocale ) { fallbackLocales.push( fallbackLocale ) } );
       }
      fallbackLocales.push( 'en' );

      var localeStrings = null;

      for ( var locale of fallbackLocales ) {
        localeStrings = phet.chipper.strings[ locale ];
        if ( localeStrings ) {
          break;
        }
      }

      return stringOverrides[ key ] || window.phet.chipper.mapString( localeStrings[ key ], stringTest );
    };
  })();
