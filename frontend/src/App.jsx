import React, { useEffect } from 'react';
import Authenticator from './components/auth/Authenticator';
import i18n from 'i18next';
import detector from 'i18next-browser-languagedetector';
import { initReactI18next, useTranslation } from 'react-i18next';
import { Redirect, Switch, Route, useLocation } from 'react-router-dom';
import { SnackbarProvider, useSnackbar } from 'notistack';
import { createTheme, CssBaseline, ThemeProvider, useMediaQuery } from '@material-ui/core';
import DashboardIcon from '@material-ui/icons/Dashboard';
import ScheduleIcon from '@material-ui/icons/Schedule';
import SettingsIcon from '@material-ui/icons/Settings';
import BarChartIcon from '@material-ui/icons/BarChart';
import FolderIcon from '@material-ui/icons/FolderOutlined';
import AllJobsIcon from '@material-ui/icons/FolderSpecialOutlined';
import StatusPagesIcon from '@material-ui/icons/NetworkCheck';

import translationEN from './locales/en/translation.json';
import translationDA from './locales/da/translation.json';
import translationDE from './locales/de/translation.json';
import translationIT from './locales/it/translation.json';
import translationRU from './locales/ru/translation.json';
import translationFR from './locales/fr/translation.json';
import translationZhTW from './locales/zh_TW/translation.json';
import translationRo from './locales/ro/translation.json';
import translationPL from './locales/pl/translation.json';
import translationPtBR from './locales/pt_BR/translation.json';
import translationZhCN from './locales/zh_CN/translation.json';
import translationHU from './locales/hu/translation.json';
import translationtrTR from './locales/tr_TR/translation.json';
import translationAR from './locales/ar/translation.json';
import translationID from './locales/id/translation.json';
import translationES from './locales/es/translation.json';
import translationUK from './locales/uk/translation.json';

import AppMenu from './components/AppMenu';
import Dashboard from './components/dashboard/Dashboard';
import Jobs from './components/jobs/Jobs';
import JobEditor from './components/jobs/JobEditor';
import History from './components/jobs/History';
import NotFound from './components/misc/NotFound';
import Settings from './components/settings/Settings';
import ConfirmEmailChange from './components/auth/ConfirmEmailChange';
import ConfirmNotificationChannel from './components/auth/ConfirmNotificationChannel';
import AppToolbar from './components/AppToolbar';
import Statistics from './components/statistics/Statistics';
import AppLayout from './components/AppLayout';

import { updateUserLanguage } from './utils/API';

import 'moment/locale/de';
import 'moment/locale/it';
import 'moment/locale/ru';
import 'moment/locale/fr';
import 'moment/locale/ro';
import 'moment/locale/pl';
import 'moment/locale/zh-tw';
import 'moment/locale/pt-br';
import 'moment/locale/zh-cn';
import 'moment/locale/hu';
import 'moment/locale/tr';
import 'moment/locale/ar';
import 'moment/locale/id';
import 'moment/locale/es';
import 'moment/locale/uk';
import moment from 'moment';
import useLanguageCode, { getLanguageCode } from './hooks/useLanguageCode';
import { Config } from './utils/Config';
import StatusPages from './components/statuspages/StatusPages';
import StatusPageEditor from './components/statuspages/StatusPageEditor';
import useViewport from './hooks/useViewport';
import { useDispatch, useSelector } from 'react-redux';
import { setUiSetting } from './redux/actions';
import useFolders from './hooks/useFolders';
import Folders from './components/jobs/Folders';
import { useMemo } from 'react';

export let snackbarRef = null;

const LANGUAGE_RESOURCES = {
  en: {
    translation: translationEN
  },
  de: {
    translation: translationDE
  },
  da: {
    translation: translationDA
  },
  it: {
    translation: translationIT
  },
  ru: {
    translation: translationRU
  },
  fr: {
    translation: translationFR
  },
  zh_TW: {
    translation: translationZhTW,
  },
  ro: {
    translation: translationRo,
  },
  pl: {
    translation: translationPL,
  },
  pt_BR: {
    translation: translationPtBR,
  },
  zh_CN: {
    translation: translationZhCN,
  },
  hu_HU: {
    translation: translationHU,
  },
  tr_TR: {
    translation: translationtrTR,
  },
  ar: {
    translation: translationAR
  },
  id: {
    translation: translationID
  },
  es: {
    translation: translationES
  },
  uk: {
    translation: translationUK
  }
};

i18n
  .use(detector)
  .use(initReactI18next)
  .init({
    resources: LANGUAGE_RESOURCES,
    fallbackLng: Config.fallbackLanguage,
    interpolation: {
      escapeValue: false
    }
  });

i18n
  .on('languageChanged', () => {
    const lang = getLanguageCode(i18n.languages);
    updateUserLanguage(lang);
  });

function SnackbarReferenceProvider() {
  snackbarRef = useSnackbar();
  return <></>;
}

function diffLang(lang1, lang2, prefix = '') {
  for (let key in lang1) {
    if (typeof (lang2[key]) === 'undefined') {
      console.log(prefix + key);
    } else if (typeof (lang1[key]) === 'object') {
      diffLang(lang1[key], lang2[key], key + '.');
    }
  }
}

function ConsoleMenu({ selectedId, onListItemClick, indentSubItems = false }) {
  const { t } = useTranslation();

  const folders = useFolders();

  const jobsSubItems = folders.map(folder => (
    {
      id: 'folders/' + folder.folderId,
      text: folder.title,
      icon: <FolderIcon />,
      href: '/jobs/folders/' + folder.folderId
    }));
  if (folders.length > 0) {
    jobsSubItems.push({
      id: 'folders/all',
      text: t('jobs.allJobs'),
      icon: <AllJobsIcon />,
      href: '/jobs/folders/all'
    });
  }

  const menuItems = [
    {
      items: [
        {
          id: 'dashboard',
          text: t('common.dashboard'),
          icon: <DashboardIcon />,
          href: '/dashboard'
        },
        {
          id: 'jobs',
          text: t('common.cronjobs'),
          icon: <ScheduleIcon />,
          href: '/jobs',
          subItems: jobsSubItems
        },
        Config.enableStatusPages && {
          id: 'statuspages',
          text: t('common.statuspages'),
          icon: <StatusPagesIcon />,
          href: '/statuspages'
        },
        {
          id: 'statistics',
          text: t('common.statistics'),
          icon: <BarChartIcon />,
          href: '/statistics'
        }
      ]
    },
    {
      items: [
        {
          id: 'settings',
          text: t('common.settings'),
          icon: <SettingsIcon />,
          href: '/settings'
        }
      ]
    }
  ];

  return <AppMenu
    items={menuItems}
    selectedId={selectedId}
    onListItemClick={onListItemClick}
    indentSubItems={indentSubItems}
  />;
}

function getSelectedId(loc) {
  const locParts = loc.split('/');
  const item = locParts[1];

  if (item === 'jobs') {
    if (locParts[2] === 'folders' && locParts.length > 3) {
      return 'folders/' + locParts[3];
    }
  }

  return item;
}

const FONT_FAMILY = '"Source Sans 3", "Source Sans Pro", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

function createAppTheme(darkModePreferred) {
  const divider = darkModePreferred ? 'rgba(255, 255, 255, 0.12)' : 'rgba(60, 48, 42, 0.12)';
  const paper = darkModePreferred ? '#242220' : '#ffffff';
  const backgroundDefault = darkModePreferred ? '#1b1918' : '#f4f2ef';
  const selectedNav = darkModePreferred ? 'rgba(227, 88, 53, 0.18)' : 'rgba(195, 61, 27, 0.10)';
  const overlayBorder = `1px solid ${divider}`;
  const popoverShadow = darkModePreferred
    ? '0 4px 16px rgba(0, 0, 0, 0.42)'
    : '0 4px 14px rgba(32, 28, 26, 0.10), 0 1px 2px rgba(32, 28, 26, 0.06)';
  const dialogShadow = darkModePreferred
    ? '0 12px 32px rgba(0, 0, 0, 0.52)'
    : '0 10px 28px rgba(32, 28, 26, 0.14), 0 2px 6px rgba(32, 28, 26, 0.06)';

  return createTheme({
    palette: {
      type: darkModePreferred ? 'dark' : 'light',
      primary: {
        main: darkModePreferred ? '#e35835' : '#c33d1b',
        light: '#fc6e46',
        dark: '#8b0000'
      },
      secondary: {
        main: '#ed7b16',
        light: '#ffab4b',
        dark: '#b44d00'
      },
      background: {
        default: backgroundDefault,
        paper
      },
      divider,
      text: darkModePreferred ? {
        primary: 'rgba(255, 255, 255, 0.92)',
        secondary: 'rgba(255, 255, 255, 0.64)'
      } : {
        primary: 'rgba(32, 28, 26, 0.92)',
        secondary: 'rgba(32, 28, 26, 0.62)'
      }
    },
    typography: {
      fontFamily: FONT_FAMILY,
      h4: {
        fontWeight: 600,
        fontSize: '1.625rem',
        letterSpacing: '-0.01em'
      },
      h5: {
        fontWeight: 600
      },
      h6: {
        fontWeight: 600,
        fontSize: '1.05rem'
      },
      button: {
        textTransform: 'none',
        fontWeight: 600
      }
    },
    shape: {
      borderRadius: 6
    },
    props: {
      MuiButton: {
        disableElevation: true
      },
      MuiButtonGroup: {
        disableElevation: true
      },
      MuiAppBar: {
        elevation: 0
      }
    },
    overrides: {
      MuiCssBaseline: {
        '@global': {
          body: {
            backgroundColor: backgroundDefault
          }
        }
      },
      MuiPaper: {
        rounded: {
          borderRadius: 6
        },
        elevation1: {
          boxShadow: 'none',
          border: `1px solid ${divider}`
        },
        elevation8: {
          boxShadow: popoverShadow,
          border: overlayBorder
        },
        elevation24: {
          boxShadow: dialogShadow,
          border: overlayBorder
        }
      },
      MuiButton: {
        root: {
          borderRadius: 6,
          textTransform: 'none',
          fontWeight: 600
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none'
          },
          '&:not($containedPrimary):not($containedSecondary):not($disabled)': darkModePreferred ? {
            color: 'rgba(255, 255, 255, 0.92)',
            backgroundColor: '#3d3936',
            '&:hover': {
              backgroundColor: '#4a4541'
            }
          } : {
            color: 'rgba(0, 0, 0, 0.87)',
            backgroundColor: '#e0e0e0',
            '&:hover': {
              backgroundColor: '#d5d5d5'
            }
          }
        }
      },
      MuiButtonGroup: {
        contained: {
          boxShadow: 'none'
        },
        groupedContainedHorizontal: {
          '&:not(:last-child):not($groupedContainedPrimary):not($groupedContainedSecondary)': {
            borderRight: darkModePreferred ? `1px solid ${divider}` : '1px solid #bdbdbd'
          }
        },
        groupedContainedVertical: {
          '&:not(:last-child):not($groupedContainedPrimary):not($groupedContainedSecondary)': {
            borderBottom: darkModePreferred ? `1px solid ${divider}` : '1px solid #bdbdbd'
          }
        }
      },
      MuiOutlinedInput: {
        root: {
          borderRadius: 6
        }
      },
      MuiDialog: {
        paper: {
          borderRadius: 6,
          border: overlayBorder,
          boxShadow: dialogShadow
        }
      },
      MuiPopover: {
        paper: {
          border: overlayBorder,
          boxShadow: popoverShadow
        }
      },
      MuiMenu: {
        paper: {
          border: overlayBorder,
          boxShadow: popoverShadow
        }
      },
      MuiTableCell: {
        head: {
          fontWeight: 600,
          color: darkModePreferred ? 'rgba(255, 255, 255, 0.64)' : 'rgba(32, 28, 26, 0.62)'
        }
      },
      MuiListItem: {
        root: {
          '&$selected, &$selected:hover': {
            backgroundColor: selectedNav
          }
        }
      },
      MuiChip: {
        root: {
          borderRadius: 6
        }
      },
      MuiAppBar: {
        root: {
          boxShadow: 'none'
        }
      }
    }
  });
}

function App() {
  const location = useLocation();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const dispatch = useDispatch();

  const indentSubItems = !useSelector(state => state.ui && state.ui.menuClosed);

  const languageCode = useLanguageCode();

  diffLang(translationEN, translationDE);

  useEffect(() => {
    moment.updateLocale(languageCode, {
      calendar: LANGUAGE_RESOURCES[languageCode].translation.common.calendarFormat
    });
  }, [languageCode]);

  const darkModePreferred = useMediaQuery('(prefers-color-scheme: dark)');

  const theme = useMemo(() => createAppTheme(darkModePreferred), [darkModePreferred]);

  return (
    <ThemeProvider theme={theme}>
      <SnackbarProvider maxSnack={5} autoHideDuration={5000} preventDuplicate={true}>
        <SnackbarReferenceProvider />
        <CssBaseline />
        <Authenticator>
          <AppLayout
            menuText={t('common.menu')}
            menu={<ConsoleMenu indentSubItems={indentSubItems} selectedId={getSelectedId(location.pathname)} onListItemClick={isMobile ? () => dispatch(setUiSetting('menuClosed', true)) : () => null} />}
            toolbar={<AppToolbar />}
          >
            <Switch>
              <Route path="/dashboard" exact component={Dashboard} />
              <Route path="/jobs/folders" exact component={Folders} />
              <Route path="/jobs/:jobId/history" exact component={History} />
              <Route path="/jobs/create" exact component={JobEditor} />
              <Route path="/jobs/:jobId" exact component={JobEditor} />
              <Route path="/jobs" exact component={Jobs} />
              <Route path="/jobs/folders/:folderId" exact component={Jobs} />
              <Route path="/jobs/folders/:folderId/:jobId/history" exact component={History} />
              <Route path="/jobs/folders/:folderId/create" exact component={JobEditor} />
              <Route path="/jobs/folders/:folderId/:jobId" exact component={JobEditor} />
              {Config.enableStatusPages && <Route path="/statuspages/:statusPageId" exact component={StatusPageEditor} />}
              {Config.enableStatusPages && <Route path="/statuspages" exact component={StatusPages} />}
              <Route path="/settings" exact component={Settings} />
              <Route path="/statistics" exact component={Statistics} />
              <Route path="/confirmEmailChange/:token" exact component={ConfirmEmailChange} />
              <Route path="/confirmNotificationChannel/:token" exact component={ConfirmNotificationChannel} />
              <Redirect from="/login" exact to="/dashboard" />
              <Redirect from="/signup" exact to="/dashboard" />
              <Redirect from="/" exact to="/dashboard" />
              <NotFound />
            </Switch>
          </AppLayout>
        </Authenticator>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
