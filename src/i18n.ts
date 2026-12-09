import { KGConfig } from "./config";

type Messages = Record<string, string>;

interface Globalization {
  getPreferredLanguage(
    onSuccess: (language: { value: string }) => void,
    onError: (err: unknown) => void,
  ): void;
}

//Localization support
export class Lang {
  fallbackLocale = "en";
  availableLocales: string[];
  availableLocaleLabels: Record<string, string>;
  language: string | null = null;
  messages: Messages | null = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  _deferred: any = null;
  platformLocale: string | null = null;

  constructor() {
    const config = new KGConfig();
    this.availableLocales = [this.fallbackLocale];

    //console.info("Available locales:", config.statics.locales);
    for (const i in config.statics.locales) {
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

  init(timestamp: number) {
    const globalization = (
      navigator as Navigator & { globalization?: Globalization }
    ).globalization;
    if (globalization !== undefined) {
      const def = $.Deferred();

      globalization.getPreferredLanguage(
        (language) => {
          //console.log("platform locale:", language);
          this.platformLocale = language.value;

          def.resolve();
        },
        (err) => {
          console.error("Unable to get platform locale", err);
          def.resolve();
        },
      );
      return def.promise().then(() => this._init(timestamp));
    } else {
      return this._init(timestamp);
    }
  }

  _init(timestamp: number) {
    // check if user already selected the locale
    let lang: string = LCstorage["com.nuclearunicorn.kittengame.language"];
    this.fallbackLocale = "en";

    if (!lang || !this.isAvailable(lang)) {
      //console.log("navigator:", navigator, "platform:", this.platformLocale);
      const defaultLocale = this.platformLocale || navigator.language;
      // find closes match
      const parts = defaultLocale.split(/[-_]/);
      lang = this.fallbackLocale;

      for (let j = 0; j < this.availableLocales.length; j++) {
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

    $.getJSON<Messages>(
      "res/i18n/" + this.fallbackLocale + ".json?_=" + timestamp,
    )
      .done((fallbackLocaleMessages) => {
        this.messages = fallbackLocaleMessages;

        if (this.language != this.fallbackLocale) {
          // legacy
          console.log("trying to load legacy locale system");
          $.getJSON<Messages>("res/i18n/" + lang + ".json?_=" + timestamp)
            .then((legacyLocaleMessages) => {
              console.log(
                "loaded legacy locale for lang",
                lang,
                legacyLocaleMessages,
              );
              $.extend(this.messages, legacyLocaleMessages);
            })
            .fail(() => {
              console.warn(
                "no legacy locale ",
                "'" + lang + "'",
                " found, skipping...",
              );
            })
            .always(() => {
              // crowdin
              console.log("trying to load crowdin locale system");
              $.getJSON<Messages>(
                "res/i18n/crowdin/" + lang + ".json?_=" + timestamp,
              )
                .then((crowdinLocale) => {
                  console.log(
                    "loaded crowdin locale for lang",
                    lang,
                    crowdinLocale,
                  );
                  $.extend(this.messages, crowdinLocale);
                  this._deferred.resolve();
                })
                .fail(() => {
                  console.warn(
                    "no crowdin locale ",
                    "'" + lang + "'",
                    " found, skipping...",
                  );
                  this._deferred.resolve();
                });
            });
        } else {
          this._deferred.resolve();
        }
      })
      .fail((error) => {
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

  updateLanguage(lang: string) {
    this.language = lang;
    LCstorage["com.nuclearunicorn.kittengame.language"] = lang;
  }

  isAvailable(lang: string) {
    for (let i = 0; i < this.availableLocales.length; i++) {
      if (this.availableLocales[i] == lang) {
        return true;
      }
    }
    return false;
  }

  msg(key: string, args?: unknown[]): string {
    let msg = (this.messages as Messages)[key];
    if (!msg) {
      console.error("Key '" + key + "' wasn't found");
      return "$" + key;
    }

    if (args) {
      for (let i = 0; i < args.length; i++) {
        msg = msg.replace("{" + i + "}", args[i] as string);
      }
    }
    return msg;
  }
}

registerClass("com.nuclearunicorn.i18n.Lang", Lang);

window.i18nLang = new Lang();
// i18nLang.init();

window.$I = function $I(key, args) {
  return window.i18nLang.msg(key, args);
};
