import { backupStrings } from './backupStrings.js'

export const strings = {
  ...backupStrings,
  storage_error: {
    de: 'Änderungen sind nicht gespeichert. Lass die App geöffnet und versuche das Speichern erneut.',
    en: 'Changes are not saved. Keep the app open and retry saving.',
  },
  storage_retry: { de: 'Speichern erneut versuchen', en: 'Retry saving' },
  record_invalid: { de: 'Einige Angaben sind ungültig. Prüfe deine Eingaben; es wurde nichts geändert.', en: 'Some fields are invalid. Check your entries; nothing was changed.' },
  storage_invalid: { de: 'Gespeicherte Daten sind beschädigt oder nicht sicher lesbar. Die Originaldaten bleiben unverändert; neue Änderungen können nicht gespeichert werden.', en: 'Stored data is damaged or cannot be read safely. The original data is unchanged; new changes cannot be saved.' },
  storage_newer_version: { de: 'Einige gespeicherte Einträge stammen aus einer neueren Apiario-Version und werden nicht angezeigt. Aktualisiere die App, um sie zu sehen. Die Originaldaten bleiben unverändert; neue Änderungen können nicht gespeichert werden.', en: 'Some stored records come from a newer version of Apiario and are not shown. Update the app to see them. The original data is unchanged; new changes cannot be saved.' },
  storage_recovery: { de: 'Speichern und Rücksicherung fehlgeschlagen. Nicht neu laden; sichere zuerst deine bisherigen Einträge zurück.', en: 'Saving and recovery failed. Do not reload; recover your previous records first.' },
  colony_delete_failed: { de: 'Das Volk wurde nicht entfernt. Volk und Kontrollverlauf bleiben sichtbar. Versuche das Entfernen erneut.', en: 'The colony was not removed. Its records and inspection history remain visible. Retry deletion.' },
  colony_deleted: { de: 'Volk „{name}“ entfernt.', en: 'Colony “{name}” removed.' },
  colony_delete_undo: { de: 'Rückgängig', en: 'Undo' },
  colony_delete_retry: { de: 'Entfernen erneut versuchen', en: 'Retry deletion' },
  insp_colony_full: { de: 'Dieses Volk hat bereits 500 Kontrollen. Die Kontrolle wurde nicht verschoben; es wurden keine Einträge entfernt.', en: 'This colony already has 500 inspections. The inspection was not moved; no records were removed.' },
  update_deferred: { de: 'Update wartet: Speichere oder verwerfe offene Eingaben und sichere gegebenenfalls deine Einträge zurück.', en: 'Update waiting: save or discard open drafts and recover any pending records.' },
  update_ready: { de: 'Update bereit. Du kannst die App jetzt neu laden.', en: 'Update ready. You can reload the app now.' },
  update_apply: { de: 'Update laden', en: 'Apply update' },
  diagnose_unavailable: {
    de: 'Die Diagnosehinweise sind nicht verfügbar. Versuche einen Neustart oder wechsle zu einem anderen Tab.',
    en: 'Diagnosis guidance is unavailable. Try restarting or return to another tab.',
  },
  // Navigation
  nav_season:   { de: 'Saison',     en: 'Season'  },
  nav_diagnose: { de: 'Diagnose',   en: 'Diagnose' },
  nav_inspect:  { de: 'Kontrolle',  en: 'Inspect'  },
  nav_myhive:   { de: 'Mein Stock', en: 'My Hive'  },

  // Season screen
  season_week:        { de: 'Woche',               en: 'Week'              },
  season_week_lower:  { de: 'Woche',               en: 'week'              },
  season_this_word:   { de: 'Diese',               en: 'This'              },
  season_this_week:   { de: 'Aufgaben diese Woche', en: "This week's tasks" },
  season_tasks_noun:  { de: 'Aufgaben zu prüfen',   en: 'things to check'  },
  season_nothing:     { de: 'Diese Woche nichts Dringendes. Bald wieder vorbeischauen.', en: 'Nothing urgent this week. Check back soon.' },
  season_end_of_week: { de: 'Ende der Woche', en: 'end of week' },
  next_actions_title: { de: 'Nächste Schritte',     en: 'Next actions'      },
  next_action_unavailable: { de: 'Das gewählte Volk oder die Aufgabe ist nicht mehr verfügbar.', en: 'The selected colony or task is no longer available.' },
  insp_date_unknown: { de: 'Unbekanntes Kontrolldatum', en: 'Unknown inspection date' },
  sparkline_lower: { de: 'niedriger ▾', en: 'lower ▾' },
  sparkline_higher: { de: 'höher ▴', en: 'higher ▴' },
  sparkline_not_enough: { de: 'Nicht genug Daten', en: 'Not enough data' },

  // Week picker
  week_previous:      { de: 'Vorherige Woche',      en: 'Previous week'     },
  week_next:          { de: 'Nächste Woche',        en: 'Next week'         },
  week_today:         { de: 'Zur aktuellen Woche',  en: 'Jump to this week' },

  // Urgency badges
  urgency_urgent:    { de: 'Dringend', en: 'Urgent'    },
  urgency_important: { de: 'Wichtig',  en: 'Important' },
  urgency_routine:   { de: 'Routine',  en: 'Routine'   },

  // Task log
  done_badge:         { de: 'Erledigt',              en: 'Done'                },
  task_check:          { de: 'Aufgabe abhaken',      en: 'Check task'          },
  task_uncheck:        { de: 'Abhaken zurücknehmen', en: 'Uncheck task'        },
  log_title:          { de: 'Verlauf',               en: 'History'             },
  log_delete_entry:   { de: 'Eintrag löschen',       en: 'Delete entry'        },
  log_custom_btn:     { de: '+ Eigener Eintrag',     en: '+ Custom entry'      },
  log_task_subtitle:  { de: 'Saisonaufgabe abgehakt', en: 'Season task checked off' },
  log_empty:          { de: 'Noch keine Einträge.',  en: 'No entries yet.'     },
  log_save:           { de: 'Speichern',             en: 'Save'                },
  log_cancel:         { de: 'Abbrechen',             en: 'Cancel'              },
  log_placeholder:    { de: 'Was hast du gemacht?',  en: 'What did you do?'    },
  log_date_label:     { de: 'Datum',                 en: 'Date'                },

  // My Hive
  myhive_title:     { de: 'Mein Stock',                       en: 'My Hive'                       },
  myhive_subtitle:  { de: 'Dein Profil formt deine Empfehlungen', en: 'Your profile shapes your guidance' },
  myhive_colony_count_one:   { de: '{n} Volk',   en: '{n} colony'   },
  myhive_colony_count_other: { de: '{n} Völker', en: '{n} colonies' },

  // Colonies section (inside My Hive)
  colonies_title:              { de: 'Deine Völker',                              en: 'Your colonies'                         },
  colonies_empty:              { de: 'Noch keine Völker hinzugefügt.',            en: 'No colonies added yet.'                },
  colonies_add_button:         { de: '+ Neues Volk',                              en: '+ Add a colony'                        },
  colonies_name_placeholder:   { de: 'Name des Volks (z. B. Apfelbaum)',          en: 'Colony name (e.g. Apple tree)'         },
  colonies_notes_placeholder:  { de: 'Notizen (optional)',                        en: 'Notes (optional)'                      },
  colonies_save:               { de: 'Speichern',                                 en: 'Save'                                  },
  colonies_cancel:             { de: 'Abbrechen',                                 en: 'Cancel'                                },
  colonies_edit:               { de: 'Bearbeiten',                                en: 'Edit'                                  },
  colonies_delete:             { de: 'Entfernen',                                 en: 'Remove'                                },
  colonies_delete_confirm_zero: {
    de: 'Volk „{name}“ wirklich entfernen? Es hat keine Kontrollen.',
    en: 'Really remove the colony “{name}”? It has no inspections.',
  },
  colonies_delete_confirm_one: {
    de: 'Volk „{name}“ wirklich entfernen? Die 1 Kontrolle wird ebenfalls gelöscht.',
    en: 'Really remove the colony “{name}”? Its 1 inspection will also be deleted.',
  },
  colonies_delete_confirm_many: {
    de: 'Volk „{name}“ wirklich entfernen? Die {count} Kontrollen werden ebenfalls gelöscht.',
    en: 'Really remove the colony “{name}”? Its {count} inspections will also be deleted.',
  },
  colonies_created_on:         { de: 'Angelegt am',                               en: 'Added on'                              },
  profile_title:    { de: 'Profil',                           en: 'Profile'                       },
  theme_design_label: { de: 'Design',                          en: 'Design'                        },
  lang_group_label:   { de: 'Sprache',                         en: 'Language'                      },
  hive_count_title: { de: 'Anzahl Völker',                    en: 'Number of hives'               },
  climate_title:    { de: 'Klimazone',                        en: 'Climate zone'                  },
  experience_title: { de: 'Erfahrung',                        en: 'Experience level'              },
  hive_1:           { de: '1 Volk',                           en: '1 hive'                        },
  hive_2:           { de: '2–3 Völker',                       en: '2–3 hives'                     },
  hive_5:           { de: '4–9 Völker',                       en: '4–9 hives'                     },
  hive_10:          { de: '10 oder mehr',                     en: '10 or more'                    },
  zone_northern:    { de: 'Nordeuropa',                       en: 'Northern Europe'               },
  zone_central:     { de: 'Mitteleuropa',                     en: 'Central Europe'                },
  zone_mediterranean: { de: 'Mittelmeer',                     en: 'Mediterranean'                 },
  zone_other:       { de: 'Sonstige',                         en: 'Other'                         },
  exp_0:            { de: 'Erstes Jahr',                      en: 'First year'                    },
  exp_1:            { de: '1–3 Saisons',                      en: '1–3 seasons'                   },
  exp_2:            { de: 'Erfahren (4+ Jahre)',              en: 'Experienced (4+ years)'        },

  // About the project
  about_title: { de: 'Über Apiario', en: 'About Apiario' },
  about_body: {
    de: 'Apiario ist ein kleines, persönliches Projekt für Imkerei-Aufzeichnungen. Für mich selbst entwickelt und mit Freunden geteilt.',
    en: 'Apiario is a small, personal project for keeping beekeeping records. Built for myself and shared with friends.',
  },
  about_creator: { de: 'Entwickelt von @Paaaddy', en: 'Created by @Paaaddy' },

  // Bee year review (My Hive → Colonies)
  yearreview_title:         { de: 'Mein Bienenjahr',                                      en: 'My beekeeping year'                          },
  yearreview_entry_hint:    { de: 'Dein Jahr über alle Völker auf einen Blick – zum Teilen.', en: 'Your whole year across all colonies – ready to share.' },
  yearreview_back:          { de: 'Zurück',                                                en: 'Back'                                        },
  yearreview_year_group:    { de: 'Jahr wählen',                                           en: 'Choose year'                                 },
  yearreview_harvest_label: { de: 'kg Honig geerntet',                                     en: 'kg of honey harvested'                       },
  yearreview_count_label:   { de: 'Kontrollen',                                            en: 'inspections'                                 },
  yearreview_stat_inspections: { de: 'Kontrollen',                                         en: 'Inspections'                                 },
  yearreview_stat_colonies: { de: 'Kontrollierte Völker',                                  en: 'Colonies inspected'                          },
  yearreview_stat_busiest:  { de: 'Stärkster Monat',                                       en: 'Busiest month'                               },
  yearreview_stat_treatments: { de: 'Behandlungen',                                        en: 'Treatments'                                  },
  yearreview_stat_varroa:   { de: 'Ø Varroa',                                              en: 'Avg varroa'                                  },
  yearreview_varroa_peak:   { de: 'Höchstwert {peak}',                                     en: 'Peak {peak}'                                 },
  yearreview_stat_queen:    { de: 'Königin gesichtet',                                     en: 'Queen sightings'                             },
  yearreview_stat_tasks:    { de: 'Erledigte Aufgaben',                                    en: 'Tasks completed'                             },
  yearreview_stat_notes:    { de: 'Eigene Notizen',                                        en: 'Own notes'                                   },
  yearreview_top_colony:    { de: 'Stärkstes Volk',                                        en: 'Top colony'                                  },
  yearreview_removed_colony: { de: 'Entferntes Volk',                                      en: 'Removed colony'                              },
  yearreview_months_label:  { de: 'Kontrollen pro Monat',                                  en: 'Inspections per month'                       },
  yearreview_span:          { de: 'Erste Kontrolle {first}, letzte {last}',                en: 'First inspection {first}, last {last}'       },
  yearreview_empty:         { de: 'Für {year} gibt es noch keine Einträge. Kontrollen und erledigte Aufgaben erscheinen hier automatisch.', en: 'Nothing recorded for {year} yet. Inspections and completed tasks appear here automatically.' },
  yearreview_share:         { de: 'Mein Jahr teilen',                                      en: 'Share my year'                               },
  yearreview_share_text_harvest: { de: 'Mein Bienenjahr {year}: {kg} kg Honig aus {colonies} Völkern, {count} Kontrollen.', en: 'My beekeeping year {year}: {kg} kg of honey from {colonies} colonies, {count} inspections.' },
  yearreview_share_text_plain:   { de: 'Mein Bienenjahr {year}: {count} Kontrollen an {colonies} Völkern.', en: 'My beekeeping year {year}: {count} inspections across {colonies} colonies.' },
  yearreview_share_unsupported:  { de: 'Teilen wird auf diesem Gerät nicht unterstützt.',   en: 'Sharing is not supported on this device.' },

  // Data backup / export-import
  data_title:       { de: 'Datensicherung',                          en: 'Data & backup'                  },
  data_hint:        { de: 'Exportiere deine Daten als Backup oder stelle sie aus einer Datei wieder her.', en: 'Export your data as a backup or restore it from a file.' },
  data_export:      { de: 'Export als JSON',                        en: 'Export as JSON'                 },
  data_import:      { de: 'Import aus Datei',                       en: 'Import from file'               },
  data_exported:    { de: 'Exportiert',                             en: 'Exported'                       },

  data_import_reload: { de: 'Daten geladen. App wird neu geladen …', en: 'Data loaded. Reloading app…'   },
  data_import_error_parse:      { de: 'Keine gültige JSON-Datei.',        en: 'Not a valid JSON file.'           },
  data_import_error_format:     { de: 'Keine Apiario-Sicherung.',         en: 'Not an Apiario backup file.'      },
  data_import_error_unexpected: { de: 'Beim Import ist etwas schiefgelaufen.', en: 'Something went wrong during import.' },

  // Privacy disclosure
  privacy_title:            { de: 'Datenschutz',                       en: 'Your data'                       },
  privacy_body:             { de: 'Alle deine Daten – Profil, Völker, Kontrollen und Verlauf – werden ausschließlich auf diesem Gerät gespeichert (localStorage). Die App selbst sendet keine Daten an einen Server und es gibt kein Cloud-Backup. Im Freisprechmodus, falls genutzt, wird Mikrofonaudio an den Spracherkennungsdienst deines Browsers übertragen.', en: 'All your data – profile, colonies, inspections and history – is stored exclusively on this device (localStorage). The app itself sends no data to a server and there is no cloud backup. Hands-free mode, if you use it, streams microphone audio to your browser vendor\u2019s speech-recognition service.' },
  privacy_delete_warning:   { de: 'Wenn du die App löschst oder die Browserdaten dieser Seite entfernst, gehen deine Daten unwiderruflich verloren.', en: 'If you delete the app or clear this site\u2019s browser data, your data will be lost permanently.' },
  privacy_export_pointer:   { de: 'Nutze die „Datensicherung"-Funktion oben, um deine Daten regelmäßig als Datei zu exportieren.', en: 'Use the "Data & backup" section above to regularly export your data as a file.' },

  // Diagnosis
  diagnose_title:      { de: 'Diagnose',                       en: 'Diagnosis'                    },
  diagnose_step:       { de: 'Schritt',                        en: 'Step'                         },
  diagnose_restart:    { de: 'Neu starten',                    en: 'Start over'                   },
  diagnose_back:       { de: 'Zurück',                         en: 'Back'                         },
  diagnose_likely:     { de: 'Wahrscheinliche Ursache',        en: 'Likely cause'                 },
  diagnose_what_to_do: { de: 'Was tun',                        en: 'What to do'                   },
  diagnose_call_expert:{ de: 'Einen Imker-Experten kontaktieren', en: 'Contact a beekeeping expert' },

  // Web Share
  share_result:  { de: 'Teilen',             en: 'Share'       },
  share_copied:  { de: 'In Zwischenablage',  en: 'Copied'      },

  // Onboarding
  onboarding_title:    { de: 'Apiario',                        en: 'Apiario'                      },
  onboarding_subtitle: { de: 'Dein Imker-Begleiter',           en: 'Your beekeeping companion'    },
  onboarding_q_hives:  { de: 'Wie viele Völker hältst du?',   en: 'How many hives do you keep?'  },
  onboarding_q_zone:   { de: 'Wo bist du ansässig?',          en: 'Where are you located?'       },
  onboarding_q_exp:    { de: 'Wie lange imkerst du schon?',   en: 'How long have you been keeping bees?' },
  onboarding_lets_go:              { de: "Los geht's",                              en: "Let's go"                                   },
  onboarding_continue:             { de: 'Weiter',                                  en: 'Continue'                                   },
  onboarding_complete_title:       { de: 'Du bist startklar!',                      en: "You're all set!"                            },
  onboarding_feature_season_desc:  { de: 'Saisonale Aufgaben für deine Völker',     en: 'Seasonal tasks for your colonies'           },
  onboarding_feature_diagnose_desc:{ de: 'Symptome prüfen und Diagnose stellen',    en: 'Check symptoms and get a diagnosis'         },
  onboarding_feature_myhive_desc:  { de: 'Verlauf führen und Profil anpassen',      en: 'Track your history and update your profile' },
  onboarding_privacy_step_body:    { de: 'Deine Daten – Profil, Völker und Verlauf – werden ausschließlich auf diesem Gerät gespeichert. Es gibt keine Konten und kein Cloud-Backup. Im Freisprechmodus, falls genutzt, wird Mikrofonaudio an den Spracherkennungsdienst deines Browsers übertragen.', en: 'Your data – profile, colonies and history – is stored only on this device. There are no accounts and no cloud backup. Hands-free mode, if you use it, streams microphone audio to your browser vendor\u2019s speech-recognition service.' },
  onboarding_privacy_import_prompt:{ de: 'Hast du bereits ein Backup? Importiere es jetzt.', en: 'Already have a backup? Import it now.' },


  // PWA install hint
  pwa_badge:       { de: 'App installieren', en: 'Install app' },
  pwa_title:       { de: 'Schneller Zugriff wie eine native App', en: 'Get faster access like a native app' },
  pwa_body:        { de: 'Installiere Apiario auf deinem Startbildschirm für Offline-Zugriff und schnelleren Start.', en: 'Install Apiario to your home screen for offline access and quicker launch.' },
  pwa_install_cta: { de: 'Jetzt installieren', en: 'Install now' },
  pwa_manual_hint: { de: 'Wenn kein Installieren-Button erscheint: Browser-Menü öffnen und „Zum Startbildschirm hinzufügen“ wählen.', en: 'If no install button appears, open your browser menu and choose “Add to Home Screen”.' },
  pwa_later_hint:  { de: 'Du kannst das auch später in „Mein Stock“ machen.', en: 'You can also do this later from “My Hive”.' },
  pwa_dismiss:     { de: 'Installationshinweis schließen', en: 'Dismiss install hint' },

  // Voice overlay
  voice_title:             { de: 'Freisprechmodus aktiv',    en: 'Hands-free mode active'    },
  voice_starting: { de: 'Mikrofon wird gestartet…', en: 'Starting microphone...' },
  voice_ended: { de: 'Das Mikrofon hört nicht mehr zu. Starte den Freisprechmodus bei Bedarf erneut.', en: 'The microphone stopped listening. Restart hands-free mode when ready.' },
  voice_unsupported: { de: 'Dieser Browser unterstützt keine Spracherkennung. Du kannst die App weiterhin per Hand bedienen.', en: 'This browser does not support speech recognition. You can still use the app without voice.' },
  voice_error: { de: 'Spracherkennung fehlgeschlagen. Du kannst sie erneut starten oder die App per Hand bedienen.', en: 'Speech recognition failed. You can restart it or use the app without voice.' },

  voice_restart: { de: 'Freisprechmodus erneut starten', en: 'Restart hands-free' },
  voice_listening:         { de: 'Auf Befehle hörend…',      en: 'Listening for commands...' },
  voice_cmd_diagnose:      { de: '"diagnose"',                en: '"diagnose"'                },
  voice_cmd_diagnose_desc: { de: 'zum Diagnose-Tab wechseln', en: 'go to diagnose tab'       },
  voice_cmd_season:        { de: '"saison"',                  en: '"season"'                 },
  voice_cmd_season_desc:   { de: 'zum Wochen-Tab wechseln',   en: 'go to season / week tab'  },

  voice_cmd_myhive:        { de: '"stock"',                   en: '"my hive"'                },
  voice_cmd_myhive_desc:   { de: 'Profil, Verlauf und Völker', en: 'profile, log and colonies' },
  voice_cmd_stop:          { de: '"stop"',                    en: '"stop"'                   },
  voice_cmd_stop_desc:     { de: 'Freisprechmodus beenden',   en: 'exit hands-free mode'     },
  voice_heard:             { de: 'Gehört:',                  en: 'Heard:'                   },
  voice_tap_stop:          { de: 'Tippen zum Stoppen',       en: 'Tap anywhere to stop'     },

  // Risk annotations (shown on tasks and diagnosis outcomes)
  risk_caution_label: { de: 'Hinweis zum Schutz der Bienen', en: 'Note for bee welfare' },
  risk_warning_label: { de: 'Risiko für die Bienen',         en: 'Risk to the bees'      },
  risk_mitigation:    { de: 'So vermeidest du Schaden',      en: 'How to avoid harm'     },

  // Secret / unlockable tasks
  secret_badge:          { de: 'Geheimer Tipp',              en: 'Secret tip'              },
  secret_unique_value:   { de: 'Warum dieser Tipp besonders ist', en: 'Why this tip is special' },
  secret_locked_teaser:  {
    de: 'Ein weiterer geheimer Tipp wartet — noch {n} Aufgabe(n) abhaken, um ihn freizuschalten.',
    en: 'Another secret tip is waiting — check off {n} more task(s) to unlock it.',
  },

  // Voice permission modal (shown when microphone access was declined)
  voice_perm_title:   { de: 'Mikrofon blockiert',                                                                                                                                                  en: 'Microphone blocked'                                                                                                                                      },
  voice_perm_body:    { de: 'Der Freisprechmodus benötigt Zugriff auf dein Mikrofon. Es sieht so aus, als hättest du die Berechtigung versehentlich abgelehnt.',                                   en: 'Hands-free mode needs access to your microphone. It looks like the permission request was declined.'                                                     },
  voice_perm_howto:   { de: 'So gibst du den Zugriff wieder frei: Tippe auf das Schloss- oder Mikrofonsymbol in der Adressleiste deines Browsers und erlaube den Mikrofonzugriff für diese Seite.', en: 'To re-enable it, tap the lock or microphone icon in your browser\u2019s address bar and allow microphone access for this site.' },
  voice_perm_retry:   { de: 'Erneut versuchen',                                                                                                                                                    en: 'Try again'                                                                                                                                                },
  voice_perm_dismiss: { de: 'Schließen',                                                                                                                                                           en: 'Close'                                                                                                                                                    },

  // BeeFab
  fab_label: { de: 'Bienen-Freisprechmodus', en: 'Bee hands-free mode' },

  // My Hive tab strip
  tab_colonies:    { de: 'Völker',     en: 'Colonies'    },
  tab_inspections: { de: 'Kontrollen', en: 'Inspections' },
  tab_log:         { de: 'Verlauf',    en: 'Log'         },
  tab_profile:     { de: 'Profil',     en: 'Profile'     },

  // Guide/Learn tab
  nav_learn:      { de: 'Lernen',     en: 'Learn'      },

  learn_search:   { de: 'Suchen…',    en: 'Search…'    },



  learn_source:   { de: 'Quelle',     en: 'Source'     },
  learn_no_results: { de: 'Keine Einträge gefunden.', en: 'No entries found.' },
  learn_difficulty_beginner: { de: 'Einsteiger', en: 'Beginner' },
  learn_difficulty_intermediate: { de: 'Fortgeschritten', en: 'Intermediate' },
  learn_difficulty_advanced: { de: 'Experte', en: 'Advanced' },

// Inspection form
  insp_title_add:             { de: 'Neue Kontrolle',              en: 'New inspection'           },
  insp_title_edit:            { de: 'Kontrolle bearbeiten',        en: 'Edit inspection'          },
  insp_section_when:          { de: 'Datum & Volk',                en: 'Date & colony'            },
  insp_section_health:        { de: 'Gesundheit',                  en: 'Health'                   },
  insp_section_treatment:     { de: 'Behandlung',                  en: 'Treatment'                },
  insp_date_label:            { de: 'Datum',                       en: 'Date'                     },
  insp_colony_label:          { de: 'Volk',                        en: 'Colony'                   },

  insp_card_expand:           { de: 'aufklappen',                  en: 'expand'                   },
  insp_card_collapse:         { de: 'zuklappen',                   en: 'collapse'                 },
  insp_queen_label:           { de: 'Königin',                     en: 'Queen'                    },
  insp_queen_seen:            { de: 'Gesehen',                     en: 'Seen'                     },
  insp_queen_eggs:            { de: 'Eier',                        en: 'Eggs'                     },
  insp_queen_larvae:          { de: 'Maden',                       en: 'Larvae'                   },
  insp_queen_not_seen:        { de: 'Nicht gesehen',               en: 'Not seen'                 },
  insp_queen_year_label:      { de: 'Königin eingeführt',          en: 'Queen introduced'         },
  insp_queen_year_placeholder:{ de: 'Jahr eingeben (z.B. 2024)',   en: 'Enter year (e.g. 2024)'   },
  insp_harvest_label:         { de: 'Honigernte',                  en: 'Honey harvest'            },
  insp_harvest_placeholder:   { de: 'Kg eingeben (z.B. 15.5)',     en: 'Enter kg (e.g. 15.5)'     },
  insp_varroa_label:          { de: 'Varroa / 100 Bienen',         en: 'Varroa / 100 bees'        },
  insp_varroa_not_tested:     { de: 'Nicht getestet',               en: 'Not tested'               },
  insp_brood_label:           { de: 'Brutstimmung',                en: 'Brood pattern'            },
  insp_brood_none:            { de: 'Keine',                         en: 'None'                     },
  insp_brood_scattered:       { de: 'Zerstreut',                    en: 'Scattered'                },
  insp_brood_patchy:          { de: 'Fleckenhaft',                  en: 'Patchy'                   },
  insp_brood_solid:           { de: 'Stetig',                        en: 'Solid'                    },
  insp_honeystores_label:     { de: 'Honigvorräte',                en: 'Honey stores'             },
  insp_honeystores_empty:     { de: 'Leer',                        en: 'Empty'                    },
  insp_honeystores_quarter:   { de: 'Viertel',                     en: 'Quarter'                  },
  insp_honeystores_half:      { de: 'Halb',                        en: 'Half'                     },
  insp_honeystores_threequarters: { de: 'Dreiviertel',             en: 'Three quarters'         },
  insp_honeystores_full:      { de: 'Voll',                        en: 'Full'                     },
  insp_population_label:      { de: 'Volksstärke',                 en: 'Population'               },
  insp_population_very_low:   { de: 'Sehr gering',                 en: 'Very low'                 },
  insp_population_low:        { de: 'Gering',                      en: 'Low'                      },
  insp_population_normal:     { de: 'Normal',                      en: 'Normal'                   },
  insp_population_high:       { de: 'Hoch',                        en: 'High'                     },
  insp_population_very_high:  { de: 'Sehr hoch',                   en: 'Very high'                },
  insp_temperament_label:     { de: 'Temperament',                 en: 'Temperament'              },
  insp_temperament_calm:      { de: 'Ruhig',                       en: 'Calm'                     },
  insp_temperament_normal:    { de: 'Normal',                      en: 'Normal'                   },
  insp_temperament_defensive: { de: 'Defensiv',                    en: 'Defensive'                },
  insp_treatment_label:       { de: 'Behandlung',                  en: 'Treatment'                },
  insp_treatment_none:        { de: 'Keine Behandlung',            en: 'None'                     },
  insp_treatment_varroa:      { de: 'Varroa-Behandlung',           en: 'Varroa treatment'         },
  insp_treatment_feeding:     { de: 'Füttern',                     en: 'Feeding'                  },
  insp_treatment_queen:       { de: 'Wechsel Königin',             en: 'Queen replacement'        },
  insp_treatment_other:       { de: 'Sonstige',                    en: 'Other'                    },
  // Treatment register (derived from inspections; CSV export)
  treatment_register_title:          { de: 'Behandlungsregister',  en: 'Treatment register' },
  treatment_register_back:           { de: 'Zurück zu den Kontrollen', en: 'Back to inspections' },
  treatment_register_note:           { de: 'Das Register wird aus deinen Kontrollen abgeleitet. Das gesetzliche Bestandsbuch verlangt unter Umständen weitere Angaben: Präparat, Chargennummer, Dosis und Wartezeit. Trage sie in den Notizen der jeweiligen Kontrolle ein.', en: 'The register is derived from your inspections. The legal Bestandsbuch may require more details: product, batch number, dose and withdrawal period. Record them in the notes of the inspection.' },
  treatment_register_empty:          { de: 'Noch keine Behandlungen. Behandlungen, die du bei einer Kontrolle erfasst, erscheinen hier.', en: 'No treatments yet. Treatments recorded in an inspection appear here.' },
  treatment_register_year:           { de: 'Jahr',                en: 'Year'               },
  treatment_register_export:         { de: 'CSV exportieren',     en: 'Export CSV'         },
  treatment_register_colony_removed: { de: 'Volk entfernt',       en: 'Removed colony'     },
  treatment_register_col_colony:     { de: 'Volk',                en: 'Colony'             },
  insp_save:                  { de: 'Speichern',                   en: 'Save'                     },
  insp_cancel:                { de: 'Abbrechen',                   en: 'Cancel'                   },
  insp_delete:                { de: 'Löschen',                     en: 'Delete'                   },
  insp_delete_confirm:        { de: 'Diese Kontrolle wirklich löschen?', en: 'Really delete this inspection?' },
  insp_add_button:            { de: '+ Kontrolle',                 en: '+ Inspect'                },
  insp_edit_label:            { de: 'Bearbeiten',                  en: 'Edit'                     },
  insp_notes_label:           { de: 'Notizen',                     en: 'Notes'                    },
  insp_notes_placeholder:     { de: 'Was hast du beobachtet?',     en: 'What did you observe?'     },
  insp_treatment_placeholder: { de: 'Behandlung beschreiben',       en: 'Describe treatment'        },

  // Inspection tab / colony card
  insp_tab_empty:      { de: 'Noch keine Kontrollen. Tippe auf + Kontrolle, um deine erste aufzuzeichnen.', en: 'No inspections yet. Tap + Inspect to record your first one.' },
  insp_no_colonies:    { de: 'Füge zuerst ein Volk hinzu, um Kontrollen zu erfassen.', en: 'Add a colony in My Hive first to start logging inspections.' },
  insp_last_inspected: { de: 'Zuletzt kontrolliert',               en: 'Last inspected'           },
  insp_days_ago:       { de: 'vor {n} Tag(en)',                    en: '{n} day(s) ago'           },
  insp_today:          { de: 'Heute',                              en: 'Today'                    },
  insp_yesterday:      { de: 'Gestern',                            en: 'Yesterday'                },
  insp_show_all:       { de: 'Alle anzeigen',                      en: 'Show all'                 },
  insp_never:          { de: 'Noch nie kontrolliert',              en: 'Never inspected'          },
  insp_unknown:        { de: 'Unbekanntes Kontrolldatum',          en: 'Unknown inspection date'  },
  insp_history:        { de: 'Kontrollverlauf',                    en: 'Inspection history'       },
  insp_no_history:     { de: 'Noch keine Kontrollen für dieses Volk.', en: 'No inspections for this colony yet.' },
  // Varroa traffic light: the level label and the seasonal threshold it is judged against
  varroa_level_high:       { de: 'Hoch',                  en: 'High'                  },
  varroa_level_watch:      { de: 'Beobachten',            en: 'Watch'                 },
  varroa_level_ok:         { de: 'Im Rahmen',             en: 'In range'              },
  varroa_threshold_hint:   { de: 'Hoch ab {n} pro 100 Bienen · {season}', en: 'High from {n} per 100 bees · {season}' },
  varroa_season_main:      { de: 'Hauptsaison Mai–Okt.',  en: 'main season May–Oct'   },
  varroa_season_preseason: { de: 'Vorsaison Nov.–Apr.',   en: 'pre-season Nov–Apr'    },

  // Colony detail
  colony_total_harvest:      { de: 'Honigernte gesamt',            en: 'Total harvest'            },
  colony_harvest_unit:       { de: 'kg',                           en: 'kg'                      },
  colony_inspections_count:  { de: 'Kontrollen',                   en: 'Inspections'              },
  colony_share_status:       { de: 'Status teilen',                en: 'Share status'             },
  share_status_copied:       { de: 'Kopiert — füge den Text in deinen Chat ein.', en: 'Copied — paste it into your chat.' },
  share_status_unsupported:  { de: 'Teilen ist auf diesem Gerät nicht verfügbar. Markiere den Text unten und kopiere ihn von Hand.', en: 'Sharing is not available on this device. Select the text below and copy it by hand.' },
  share_status_text_label:   { de: 'Statusbericht zum Kopieren',    en: 'Status report to copy'    },

  // Colony status report (plain text for a mentor chat)
  report_name_line:          { de: 'Volk „{name}“',                 en: 'Colony “{name}”'          },
  report_last_inspection:    { de: 'Letzte Kontrolle',              en: 'Last inspection'          },
  report_varroa_value:       { de: 'Varroa: {n} / 100 Bienen',      en: 'Varroa: {n} / 100 bees'   },
  report_varroa_up:          { de: 'Varroa gestiegen',              en: 'Varroa up'                },
  report_varroa_down:        { de: 'Varroa gesunken',               en: 'Varroa down'              },
  report_varroa_same:        { de: 'Varroa unverändert',            en: 'Varroa unchanged'         },
  report_varroa_before:      { de: '(vorher: {n})',                 en: '(before: {n})'            },
  report_harvest_year:       { de: 'Honigernte {year}',             en: 'Honey harvest {year}'     },
  report_footer:             { de: '— gesendet mit Apiario',        en: '— sent from Apiario'      },

  // Diagnose pre-fill
  diagnose_from_inspection: { de: 'Von letzter Kontrolle starten', en: 'Start from last inspection' },

  // Climate hints
  climate_winter_hint: {
    de: 'Lass 25–30 kg Honig als Wintervorrat zurück.',
    en: 'Leave 25–30 kg honey for winter.',
  },
  climate_winter_hint_central: {
    de: 'Lass 20–25 kg Honig als Wintervorrat zurück.',
    en: 'Leave 20–25 kg honey for winter.',
  },
  climate_winter_hint_mediterranean: {
    de: 'Lass 15–20 kg Honig als Wintervorrat zurück.',
    en: 'Leave 15–20 kg honey for winter.',
  },
  climate_winter_hint_other: {
    de: 'Lass 15–20 kg Honig als Wintervorrat zurück.',
    en: 'Leave 15–20 kg honey for winter.',
  },
  climate_spring_advance: {
    de: 'Frühjahr: Aufgaben 2 Wochen vorgezogen.',
    en: 'Spring: tasks shifted 2 weeks earlier.',
  },
  climate_autumn_delay: {
    de: 'Herbst: Aufgaben 2 Wochen verschoben.',
    en: 'Autumn: tasks shifted 2 weeks later.',
  },
  climate_spring_delay: {
    de: 'Frühjahr: Aufgaben 2 Wochen verschoben.',
    en: 'Spring: tasks shifted 2 weeks later.',
  },
  climate_autumn_advance: {
    de: 'Herbst: Aufgaben 2 Wochen vorgezogen.',
    en: 'Autumn: tasks shifted 2 weeks earlier.',
  },

  // Winter store guidance banner
  winter_store_title: {
    de: '❄️ Wintervorräte prüfen',
    en: '❄️ Check winter stores',
  },
  winter_store_subtitle: {
    de: 'Überprüfe das Gewicht — Bienen verbrauchen Vorräte im Winter.',
    en: 'Heft the hive — bees consume stores through winter.',
  },
  winter_store_kg_northern: {
    de: 'Ziel: 18–22 kg Honigvorrat pro Volk.',
    en: 'Target: 18–22 kg honey stores per colony.',
  },
  winter_store_kg_central: {
    de: 'Ziel: 15–20 kg Honigvorrat pro Volk.',
    en: 'Target: 15–20 kg honey stores per colony.',
  },
  winter_store_kg_mediterranean: {
    de: 'Ziel: 12–16 kg Honigvorrat pro Volk.',
    en: 'Target: 12–16 kg honey stores per colony.',
  },
  winter_store_kg_other: {
    de: 'Ziel: 12–15 kg Honigvorrat pro Volk.',
    en: 'Target: 12–15 kg honey stores per colony.',
  },
  winter_store_beginner_tip_northern: {
    de: 'Als Anfänger: Lagere lieber etwas mehr ein (20–22 kg) und frage einen lokalen Imker nach deiner spezifischen Gegend.',
    en: 'As a beginner: err on the higher side (20–22 kg) and ask a local beekeeper for advice specific to your area.',
  },
  winter_store_beginner_tip_central: {
    de: 'Als Anfänger: Lagere lieber etwas mehr ein (18–20 kg) und frage einen lokalen Imker nach deiner spezifischen Gegend.',
    en: 'As a beginner: err on the higher side (18–20 kg) and ask a local beekeeper for advice specific to your area.',
  },
  winter_store_beginner_tip_mediterranean: {
    de: 'Als Anfänger: Lagere lieber etwas mehr ein (14–16 kg) und frage einen lokalen Imker nach deiner spezifischen Gegend.',
    en: 'As a beginner: err on the higher side (14–16 kg) and ask a local beekeeper for advice specific to your area.',
  },
  winter_store_beginner_tip_other: {
    de: 'Als Anfänger: Lagere lieber etwas mehr ein (13–15 kg) und frage einen lokalen Imker nach deiner spezifischen Gegend.',
    en: 'As a beginner: err on the higher side (13–15 kg) and ask a local beekeeper for advice specific to your area.',
  },

  next_diagnosis_queenless_reason: {
    de: 'Die letzte Kontrolle hat die Königin nicht bestätigt. Diagnose starten.',
    en: 'The latest inspection did not confirm the queen. Run diagnosis.',
  },
  next_diagnosis_varroa_reason: {
    de: 'Die letzte Kontrolle zeigt erhöhten Varroa-Druck. Diagnose starten.',
    en: 'The latest inspection shows high varroa pressure. Run diagnosis.',
  },
  next_diagnosis_brood_reason: {
    de: 'Die letzte Kontrolle zeigt ein schwaches Brutbild. Diagnose starten.',
    en: 'The latest inspection shows a weak brood pattern. Run diagnosis.',
  },
  next_setup_add_colony_title: {
    de: 'Erstes Volk hinzufügen',
    en: 'Add your first colony',
  },
  next_setup_add_colony_reason: {
    de: 'Nächste Schritte werden hilfreicher, sobald Apiario deine Völker kennt.',
    en: 'Next actions get smarter once Apiario knows what you keep.',
  },
  next_first_inspection_title: {
    de: 'Erste Kontrolle erfassen',
    en: 'Record your first inspection',
  },
  next_first_inspection_reason: {
    de: 'Eine Kontrolle macht die Hinweise zu deinen Völkern genauer.',
    en: 'One inspection makes colony guidance more precise.',
  },
  next_first_inspection_named_title: {
    de: 'Erste Kontrolle für {name} erfassen',
    en: 'Record the first inspection for {name}',
  },
  next_first_inspections_title: {
    de: 'Erste Kontrollen erfassen',
    en: 'Record first inspections',
  },
  next_first_inspections_reason: {
    de: '{count} Völker sind noch nicht kontrolliert. Beginne mit {name}.',
    en: '{count} colonies have no inspection yet. Start with {name}.',
  },
  next_dated_inspection_title: {
    de: 'Datierte Kontrolle für {name} erfassen',
    en: 'Record a dated inspection for {name}',
  },
  next_dated_inspection_reason: {
    de: 'Ohne gültiges Kontrolldatum sind keine zeitlichen Hinweise möglich.',
    en: 'A valid inspection date is needed for dated guidance.',
  },
  next_diagnosis_title: {
    de: 'Mögliches Problem bei {name}',
    en: 'Possible issue in {name}',
  },
  next_overdue_one_title: {
    de: '{name} kontrollieren',
    en: 'Inspect {name}',
  },
  next_overdue_one_reason: {
    de: 'Letzte Kontrolle war vor {days} Tag(en).',
    en: 'Last inspection was {days} days ago.',
  },
  next_overdue_many_title: {
    de: '{count} Völker kontrollieren',
    en: 'Inspect {count} colonies',
  },
  next_overdue_many_reason: {
    de: 'Älteste Kontrolle war vor {days} Tag(en).',
    en: 'Oldest inspection was {days} days ago.',
  },
  next_all_clear_title: {
    de: 'Keine dringenden nächsten Schritte',
    en: 'No urgent next actions',
  },
  next_all_clear_reason: {
    de: 'Folge weiter der saisonalen Checkliste.',
    en: 'Keep following the seasonal checklist.',
  },
}
