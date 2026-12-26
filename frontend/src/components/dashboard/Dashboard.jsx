import React from 'react';
import { Paper, makeStyles, Typography, Button, TableContainer, Grid, Box, Chip } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import Title from '../misc/Title';
import Table from '../misc/Table';
import { getDashboard, reenableUserNotifications, updateUserNewsletterSubscribe } from '../../utils/API';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useState, useCallback } from 'react';
import { setDashboardData, setUserProfile } from '../../redux/actions';
import Breadcrumbs from '../misc/Breadcrumbs';
import Heading from '../misc/Heading';
import moment from 'moment';
import { JobStatus, jobStatusText, NotificationChannelType, NotificationResult, notificationChannelTypeKey, notificationTypeText, SubscriptionStatus } from '../../utils/Constants';
import JobIcon from '../jobs/JobIcon';
import NotificationsIcon from '@material-ui/icons/Notifications';
import IconAvatar from '../misc/IconAvatar';
import YesIcon from '@material-ui/icons/Check';
import NoIcon from '@material-ui/icons/Close';
import DetailsIcon from '@material-ui/icons/MoreVert';
import { Link as RouterLink } from 'react-router-dom';
import NumberPanel from '../misc/NumberPanel';
import AddIcon from '@material-ui/icons/AlarmAdd';
import { Config } from '../../utils/Config';
import useLanguageCode from '../../hooks/useLanguageCode';
import { useSnackbar } from 'notistack';
import useUserProfile from '../../hooks/useUserProfile';
import LearnMoreIcon from '@material-ui/icons/Loyalty';
import SubscribeDialog from '../settings/SubscribeDialog';
import { Alert, AlertTitle } from '@material-ui/lab';
import EmailIcon from '@material-ui/icons/Email';
import SslCertExpiryIcon from '../misc/SslCertExpiryIcon';
import useViewport from '../../hooks/useViewport';

const useStyles = makeStyles((theme) => ({
  paper: {
    padding: theme.spacing(2),
    display: 'flex',
    overflow: 'auto',
    flexDirection: 'column'
  },
  actionButton: {
    margin: theme.spacing(1)
  },
  membershipPaper: {
    borderLeft: `4px solid ${theme.palette.primary.main}`,
    overflow: 'hidden'
  },
  membershipInner: {
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(2),
    gap: theme.spacing(2)
  },
  membershipContent: {
    display: 'flex',
    alignItems: 'flex-start',
    flex: '1 1 auto',
    minWidth: 0,
    gap: theme.spacing(2)
  },
  membershipIcon: {
    width: theme.spacing(5),
    height: theme.spacing(5),
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: theme.spacing(0.25),
    color: theme.palette.primary.main,
    backgroundColor: theme.palette.primary.main + '14'
  },
  membershipBody: {
    flex: '1 1 auto',
    minWidth: 0
  },
  membershipText: {
    marginTop: theme.spacing(0.5),
    marginBottom: theme.spacing(1.5)
  },
  membershipBenefits: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(1),
    marginBottom: theme.spacing(1)
  },
  membershipChip: {
    backgroundColor: theme.palette.action.hover
  },
  membershipAction: {
    flexShrink: 0
  }
}));

function jobHistoryLink(jobFolderId, jobId) {
  const folderId = jobFolderId || 0;
  return '/jobs' + (folderId === 0 ? '' : '/folders/' + folderId) + '/' + jobId + '/history';
}

function EventDescription({ type, details }) {
  const { t } = useTranslation();

  if (type === 'HistoryItem') {
    return <div style={{display: 'flex', alignItems: 'center'}}>
      <JobIcon enabled={true} status={details.status} />
      <div>
        <div>
          {t('events.cronjobExecution', {
            statusText: t('jobs.statuses.' + jobStatusText(details.status))
          })}
          {[JobStatus.OK, JobStatus.FAILED_HTTPERROR].includes(details.status) && <>
            &nbsp;({details.httpStatus} {details.statusText})
          </>}
        </div>
        <div>
          <Typography variant="caption">
            {details.url}
          </Typography>
        </div>
      </div>
    </div>;
  } else if (type === 'NotificationItem') {
    const success = details.result === NotificationResult.SUCCESS;
    const icon = details.channelType === NotificationChannelType.EMAIL ? EmailIcon : NotificationsIcon;
    const captionParts = [];
    if (details.channelDestination) {
      captionParts.push(t('events.channelDestination', {
        channel: t('events.channels.' + notificationChannelTypeKey(details.channelType)),
        destination: details.channelDestination
      }));
    }
    if (!success && details.resultDetails) {
      captionParts.push(details.resultDetails);
    }
    if (!captionParts.length && details.url) {
      captionParts.push(details.url);
    }
    const caption = captionParts.join(' · ');
    const captionTitle = details.url && details.url !== caption ? `${caption}\n${details.url}` : caption;
    return <div style={{display: 'flex', alignItems: 'center'}}>
      <IconAvatar icon={icon} color={success ? 'green' : 'orange'} />
      <div style={{minWidth: 0, overflow: 'hidden'}}>
        <div>
          {t(success ? 'events.notificationSent' : 'events.notificationFailed', {
            notificationType: t('events.notifications.' + notificationTypeText(details.type))
          })}
        </div>
        {caption ? <div>
          <Typography variant="caption" title={captionTitle} style={{display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
            {caption}
          </Typography>
        </div> : null}
      </div>
    </div>;
  }
  return <></>;
}

function JobSummary({ job, icon }) {
  return <div style={{display: 'flex', alignItems: 'center'}}>
    {icon}
    <div>
      <div>{job.title}</div>
      <div>
        <Typography variant="caption">{job.url}</Typography>
      </div>
    </div>
  </div>;
}

const REFRESH_INTERVAL = 60000;

function SustainingMembershipBox({ onOpen }) {
  const classes = useStyles();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const yearlyAmounts = Config.sustainingMembership.amountsAYear || [];
  const yearlyFrom = yearlyAmounts.length ? Math.min(...yearlyAmounts) : null;

  const benefits = [
    `${t('settings.subscribeDialog.maxJobTimeout')}: 5 ${t('units.long.min')}`,
    `${t('settings.subscribeDialog.maxApiCallsPerDay')}: 5000`,
    `${t('settings.subscribeDialog.maxNotificationChannels')}: 25`,
    `${t('settings.subscribeDialog.maxStatusPages')}: 15 / 20`
  ];

  const actionButton = <Button
    variant='contained'
    color='primary'
    fullWidth={isMobile}
    startIcon={<LearnMoreIcon />}
    onClick={onOpen}
    style={{whiteSpace: 'nowrap'}}
    >
    {t('settings.becomeASustainingMember')}
  </Button>;

  return <Paper className={classes.membershipPaper}>
    <Box className={classes.membershipInner} flexWrap={isMobile ? 'wrap' : 'nowrap'}>
      <Box className={classes.membershipContent} width={isMobile ? '100%' : undefined}>
        <Box className={classes.membershipIcon} aria-hidden='true'>
          <LearnMoreIcon />
        </Box>
        <Box className={classes.membershipBody}>
          <Typography variant='h6' color='primary'>
            {t('settings.sustainingMembership')}
          </Typography>
          <Typography variant='body2' className={classes.membershipText}>
            {t('dashboard.sustainingMembershipText', { serviceName: Config.productName })}
          </Typography>
          <Box className={classes.membershipBenefits}>
            {benefits.map(label => <Chip key={label} size='small' label={label} className={classes.membershipChip} />)}
          </Box>
          {yearlyFrom !== null && <Typography variant='caption' color='textSecondary'>
            {t('dashboard.sustainingMembershipFromPrice', { amount: yearlyFrom })}
          </Typography>}
        </Box>
      </Box>
      <Box className={classes.membershipAction} width={isMobile ? '100%' : undefined}>
        {actionButton}
      </Box>
    </Box>
  </Paper>;
}

export default function Dashboard() {
  const classes = useStyles();
  const dashboardData = useSelector(state => state.dashboard);
  const { t } = useTranslation();
  const [ isLoading, setIsLoading ] = useState(true);
  const dispatch = useDispatch();
  const [ savingNewsletter, setSavingNewsletter ] = useState(false);
  const [ reenablingNotifications, setReenablingNotifications ] = useState(false);
  const languageCode = useLanguageCode();
  const { enqueueSnackbar } = useSnackbar();
  const userProfile = useUserProfile();
  const [ showSubscribeDialog, setShowSubscribeDialog ] = useState(false);

  const doRefresh = useCallback(async () => {
    return getDashboard()
      .then(result => dispatch(setDashboardData(result)))
      .finally(() => setIsLoading(false));
  }, [dispatch]);

  function subscribeNewsletter(subscribe) {
    setSavingNewsletter(true);
    updateUserNewsletterSubscribe(subscribe)
      .then(() => dispatch(setUserProfile(profile => Object.keys(profile).length ? {...profile, newsletterSubscribe: subscribe} : {})))
      .then(doRefresh)
      .then(() => {
        enqueueSnackbar(t('dashboard.newsletterSaved'), { variant: 'success' });
      })
      .catch(() => enqueueSnackbar(t('dashboard.failedToSaveNewsletter'), { variant: 'error' }))
      .finally(() => setSavingNewsletter(false));
  }

  function reenableNotifications() {
    setReenablingNotifications(true);
    reenableUserNotifications()
      .then(doRefresh)
      .then(() => {
        enqueueSnackbar(t('dashboard.bounceWarning.reenableSuccess'), { variant: 'success' });
      })
      .catch(() => enqueueSnackbar(t('dashboard.bounceWarning.reenableFailed'), { variant: 'error' }))
      .finally(() => setReenablingNotifications(false));
  }

  useEffect(() => {
    doRefresh();
    const handle = window.setInterval(doRefresh, REFRESH_INTERVAL);
    return () => window.clearInterval(handle);
  }, [dispatch, t, doRefresh]);

  const LAST_EVENTS_COLUMNS = [
    {
      head: t('common.event'),
      cell: item => <EventDescription {...item} />
    },
    {
      head: t('common.date'),
      cell: event => moment(event.details.date * 1000).calendar()
    },
    {
      head: t('common.actions'),
      cell: event => <>
        <Button
          variant='outlined'
          size='small'
          startIcon={<DetailsIcon />}
          className={classes.actionButton}
          component={RouterLink}
          to={jobHistoryLink(event.details.jobFolderId, event.details.jobId)}
          >
          {t('common.details')}
        </Button>
      </>
    }
  ];

  function jobDetailsButton(job) {
    return <Button
      variant='outlined'
      size='small'
      startIcon={<DetailsIcon />}
      className={classes.actionButton}
      component={RouterLink}
      to={jobHistoryLink(job.folderId, job.jobId)}
      >
      {t('common.details')}
    </Button>;
  }

  const UPCOMING_JOBS_COLUMNS = [
    {
      head: t('jobs.titleurl'),
      cell: job => <JobSummary job={job} icon={<JobIcon enabled={true} status={JobStatus.OK} />} />
    },
    {
      head: t('jobs.nextExecution'),
      cell: job => job.nextExecution ? moment(job.nextExecution * 1000).calendar() : '-'
    },
    {
      head: t('common.actions'),
      cell: jobDetailsButton
    }
  ];

  const EXPIRING_CERTS_COLUMNS = [
    {
      head: t('jobs.titleurl'),
      cell: job => <JobSummary job={job} icon={<IconAvatar icon={NotificationsIcon} color='orange' />} />
    },
    {
      head: t('dashboard.certExpiryDate'),
      cell: job => <span style={{display: 'inline-flex', alignItems: 'center'}}>
        {moment(job.sslCertExpiry * 1000).format('LL')}
        <SslCertExpiryIcon sslCertExpiry={job.sslCertExpiry} />
      </span>
    },
    {
      head: t('common.actions'),
      cell: jobDetailsButton
    }
  ];

  const FAILED_JOBS_COLUMNS = [
    {
      head: t('jobs.titleurl'),
      cell: job => <JobSummary job={job} icon={<JobIcon enabled={true} status={job.lastStatus} />} />
    },
    {
      head: t('jobs.status'),
      cell: job => t('jobs.statuses.' + jobStatusText(job.lastStatus))
    },
    {
      head: t('common.actions'),
      cell: jobDetailsButton
    }
  ];

  return <>
    <Breadcrumbs items={[
        {
          href: '/dashboard',
          text: t('common.dashboard')
        }
      ]} />
    <Heading actionButtons={<>
        <Button
          variant='contained'
          size='small'
          startIcon={<AddIcon />}
          component={RouterLink}
          to='/jobs/create'
          >{t('jobs.createJob')}</Button>
      </>}>
      {t('common.dashboard')}
    </Heading>
    <Grid container spacing={2}>
      {dashboardData && dashboardData.notificationsAutoDisabled && <Grid item xs={12}>
        <Alert severity='error'>
          <AlertTitle>{t('dashboard.bounceWarning.title')}</AlertTitle>
          <div>
            {t('dashboard.bounceWarning.text')}
          </div>
          <div>
            <Grid container direction='row' justify='flex-end' spacing={2}>
              <Grid item>
              </Grid>
              <Grid item>
                <Button
                  size='small'
                  startIcon={<NotificationsIcon />}
                  onClick={() => reenableNotifications()}
                  disabled={reenablingNotifications}>
                  {t('dashboard.bounceWarning.reenable')}
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant='contained'
                  size='small'
                  color='primary'
                  startIcon={<EmailIcon />}
                  component={RouterLink}
                  to='/settings'>
                  {t('dashboard.bounceWarning.updateProfile')}
                </Button>
              </Grid>
            </Grid>
          </div>
        </Alert>
      </Grid>}
      <Grid item xs={6} sm={3}>
        {dashboardData && <NumberPanel number={dashboardData.enabledJobs} label={t('dashboard.enabledJobs')} />}
      </Grid>
      <Grid item xs={6} sm={3}>
        {dashboardData && <NumberPanel number={dashboardData.disabledJobs} label={t('dashboard.disabledJobs')} />}
      </Grid>
      <Grid item xs={6} sm={3}>
        {dashboardData && <NumberPanel number={dashboardData.successfulJobs} label={t('dashboard.successfulJobs')} />}
      </Grid>
      <Grid item xs={6} sm={3}>
        {dashboardData && <NumberPanel number={dashboardData.failedJobs} error={dashboardData.failedJobs>0} label={t('dashboard.failedJobs')} />}
      </Grid>
      {Config.sustainingMembership.box.enable && dashboardData && userProfile && (!userProfile.userSubscription || userProfile.userSubscription.status===SubscriptionStatus.INACTIVE || userProfile.userSubscription.status===SubscriptionStatus.CANCELLED) && (dashboardData.successfulJobs >= Config.sustainingMembership.box.successfulJobsThreshold) && <Grid item xs={12}>
          <SustainingMembershipBox onOpen={() => setShowSubscribeDialog(true)} />
        </Grid>}
      {dashboardData && dashboardData.newsletterSubscribe === 'undefined' && <Grid item xs={12}>
          <Paper>
            <Title>{t('dashboard.newsletterTitle', { serviceName: Config.productName })}</Title>
            <Box pl={2} pr={2} pt={1} pb={2}>
              <p>{t('dashboard.newsletterText', { serviceName: Config.productName })}</p>
              <Grid container direction='row' justify='flex-end' spacing={2}>
                <Grid item>
                </Grid>
                <Grid item>
                  <Button
                    size='small'
                    startIcon={<NoIcon />}
                    onClick={() => subscribeNewsletter('no')}
                    disabled={savingNewsletter}>
                    {t('dashboard.noThanks')}
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant='contained'
                    size='small'
                    color='primary'
                    startIcon={<YesIcon />}
                    onClick={() => subscribeNewsletter('yes')}
                    disabled={savingNewsletter}>
                    {t('dashboard.subscribe')}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>}
      {Config.donationBox.enable && dashboardData && dashboardData.successfulJobs >= Config.donationBox.successfulJobsThreshold && <Grid item xs={12}>
          <Paper>
            <Title>{t('dashboard.likeService', { serviceName: Config.productName })}</Title>
            <Box pl={2} pr={2} pt={1} pb={1}>
              <p>{t('dashboard.donateText', { serviceName: Config.productName })}</p>
              {languageCode==='de' && <form action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank">
                <input type="hidden" name="cmd" value="_s-xclick" />
                <input type="hidden" name="hosted_button_id" value={Config.donationBox.hostedButtonId} />
                <p>
                  <input type="image" src="https://www.paypalobjects.com/de_DE/DE/i/btn/btn_donateCC_LG.gif" border="0" name="submit" alt="Jetzt einfach, schnell und sicher online bezahlen – mit PayPal." />
                  <img alt="" border="0" src="https://www.paypalobjects.com/de_DE/i/scr/pixel.gif" width="1" height="1" />
                </p>
              </form>}
              {languageCode!=='de' && <form action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank">
                <input type="hidden" name="cmd" value="_s-xclick" />
                <input type="hidden" name="hosted_button_id" value={Config.donationBox.hostedButtonId} />
                <p>
                  <input type="image" src="https://www.paypalobjects.com/en_US/i/btn/btn_donateCC_LG.gif" border="0" name="submit" alt="PayPal - The safer, easier way to pay online!" />
                  <img alt="" border="0" src="https://www.paypalobjects.com/de_DE/i/scr/pixel.gif" width="1" height="1" />
                </p>
              </form>}
            </Box>
          </Paper>
        </Grid>}
      {dashboardData && dashboardData.failedJobList && dashboardData.failedJobList.length > 0 && <Grid item xs={12}>
        <Paper>
          <Title>{t('dashboard.failedJobsList')}</Title>
          <TableContainer>
            <Table
              size='small'
              columns={FAILED_JOBS_COLUMNS}
              items={dashboardData.failedJobList}
              empty={<em>{t('dashboard.noFailedJobs')}</em>}
              loading={isLoading}
              perPage={5}
              rowsPerPageOptions={[5, 10, 25]}
              />
          </TableContainer>
        </Paper>
      </Grid>}
      <Grid item xs={12} md={6}>
        <Paper>
          <Title>{t('dashboard.nextRuns')}</Title>
          <TableContainer>
            <Table
              size='small'
              columns={UPCOMING_JOBS_COLUMNS}
              items={(dashboardData && dashboardData.upcomingJobs) || []}
              empty={<em>{t('dashboard.noUpcoming')}</em>}
              loading={isLoading}
              />
          </TableContainer>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6}>
        <Paper>
          <Title>{t('dashboard.expiringCerts')}</Title>
          <TableContainer>
            <Table
              size='small'
              columns={EXPIRING_CERTS_COLUMNS}
              items={(dashboardData && dashboardData.expiringCerts) || []}
              empty={<em>{t('dashboard.noExpiringCerts')}</em>}
              loading={isLoading}
              perPage={5}
              rowsPerPageOptions={[5, 10, 25]}
              />
          </TableContainer>
        </Paper>
      </Grid>
      <Grid item xs={12}>
        <Paper>
          <Title>{t('dashboard.lastevents')}</Title>
          <TableContainer>
            <Table
              size='small'
              columns={LAST_EVENTS_COLUMNS}
              items={(dashboardData && dashboardData.events) || []}
              empty={<em>{t('dashboard.noevents')}</em>}
              loading={isLoading}
              perPage={5}
              rowsPerPageOptions={[5, 10, 25]}
              />
          </TableContainer>
        </Paper>
      </Grid>
    </Grid>
    {showSubscribeDialog && <SubscribeDialog onClose={() => setShowSubscribeDialog(false)} />}
  </>;
}
