// @ts-check
/**
 * FOR FULL I18N!
 */

//Localization support
class Lang {
  constructor() {
    this.fallbackLocale = "en";
    this.availableLocales = null;
    this.availableLocaleLabels = null;
    this.language = null;
    this.messages = null;
    this._deffered = null;
    this.platformLocale = null;

    var config = new classes.KGConfig();
    this.availableLocales = [this.fallbackLocale];

    //console.info("Available locales:", config.statics.locales);
    for (var i in config.statics.locales) {
      this.availableLocales.push(config.statics.locales[i]);
    }

    this.availableLocaleLabels = {
      en: "English",

      br: "Português",
      cz: "Čeština",
      de: "Deutsch",
      es: "Español",
      esl: "Español (LATAM)",
      fr: "Français",
      fro: "Ancien Français",
      he: "עִבְרִית",
      it: "Italiano",
      ja: "日本語",
      ko: "한국어",
      nl: "Nederlands",
      no: "Norsk",
      pl: "Polski",
      ro: "RO",
      ru: "Русский",
      tr: "TR",
      uk: "Українська",
      be: "Беларуская",
      zh: "中文",
      zht: "漢語",
    };
  }

  init(timestamp) {
    var self = this;
    // @ts-expect-error globalization is not a proper browser thing, but we don't only run this in a browser.
    var globalization = navigator.globalization;
    if (globalization !== undefined) {
      var def = $.Deferred();

      globalization.getPreferredLanguage(
        function (language) {
          //console.log("platform locale:", language);
          self.platformLocale = language.value;

          def.resolve();
        },
        function (err) {
          console.error("Unable to get platform locale", err);
          def.resolve();
        },
      );
      return def.promise().then(function () {
        return self._init(timestamp);
      });
    } else {
      return this._init(timestamp);
    }
  }

  _init(timestamp) {
    if (this._deffered) {
      return this._deffered.promise();
    }
    // check if user already selected the locale
    var lang = LCstorage["com.nuclearunicorn.kittengame.language"];
    this.fallbackLocale = "en";

    if (!lang || !this.isAvailable(lang)) {
      //console.log("navigator:", navigator, "platform:", this.platformLocale);
      var defaultLocale = this.platformLocale || navigator.language;
      // find closes match
      var parts = defaultLocale.split(/[-_]/);
      lang = this.fallbackLocale;

      for (var j = 0; j < this.availableLocales.length; j++) {
        if (this.availableLocales[j] == parts[0].toLowerCase()) {
          lang = this.availableLocales[j];
          break;
        }
      }
      console.log("Using preferred OS locale:", lang);
      LCstorage["com.nuclearunicorn.kittengame.language"] = lang;
    }
    // at this point we always have correct lang selected
    this.language = lang;
    var self = this;
    this._deferred = $.Deferred();
    // now we can try to load it
    // fallback

    console.log(
      "User selected locale:",
      "'" + lang + "'",
      "fallback locale",
      "'" + this.fallbackLocale + "'",
    );
    console.log("loading fallback messages");

    $.getJSON("res/i18n/" + this.fallbackLocale + ".json?_=" + timestamp)
      .done(function (fallbackLocaleMessages) {
        self.messages = fallbackLocaleMessages;

        if (self.language != self.fallbackLocale) {
          // legacy
          console.log("trying to load legacy locale system");
          $.getJSON("res/i18n/" + lang + ".json?_=" + timestamp)
            .then(function (legacyLocaleMessages) {
              console.log(
                "loaded legacy locale for lang",
                lang,
                legacyLocaleMessages,
              );
              $.extend(self.messages, legacyLocaleMessages);
            })
            .fail(function () {
              console.warn(
                "no legacy locale ",
                "'" + lang + "'",
                " found, skipping...",
              );
            })
            .always(function () {
              // crowdin
              console.log("trying to load crowdin locale system");
              $.getJSON("res/i18n/crowdin/" + lang + ".json?_=" + timestamp)
                .then(function (crowdinLocale) {
                  console.log(
                    "loaded crowdin locale for lang",
                    lang,
                    crowdinLocale,
                  );
                  $.extend(self.messages, crowdinLocale);
                  self._deferred.resolve();
                })
                .fail(function () {
                  console.warn(
                    "no crowdin locale ",
                    "'" + lang + "'",
                    " found, skipping...",
                  );
                  self._deferred.resolve();
                });
            });
        } else {
          self._deferred.resolve();
        }
      })
      .fail(function (error) {
        console.error(
          "Unable to load locale chain for  '" + lang + "', error:",
          error,
        );
      });

    return this._deferred.promise();
  }

  getAvailableLocales() {
    return this.availableLocales;
  }

  getAvailableLocaleLabels() {
    return this.availableLocaleLabels;
  }

  getLanguage() {
    return this.language;
  }

  updateLanguage(lang) {
    this.language = lang;
    LCstorage["com.nuclearunicorn.kittengame.language"] = lang;
  }

  isAvailable(lang) {
    for (var i = 0; i < this.availableLocales.length; i++) {
      if (this.availableLocales[i] == lang) {
        return true;
      }
    }
    return false;
  }

  msg(key, args) {
    var msg = this.messages[key];
    if (!msg) {
      console.error("Key '" + key + "' wasn't found");
      return "$" + key;
    }

    if (args) {
      for (var i = 0; i < args.length; i++) {
        msg = msg.replace("{" + i + "}", args[i]);
      }
    }
    return msg;
  }
}

registerClass("com.nuclearunicorn.i18n.Lang", Lang);

i18nLang = new com.nuclearunicorn.i18n.Lang();
// i18nLang.init();

/** @returns {string} */
function $I(key, args) {
  return i18nLang.msg(key, args);
}

window.$I = $I;
