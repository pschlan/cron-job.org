import React, { useEffect, useState } from 'react';
import { CircularProgress, Paper, Button, Dialog, DialogActions, DialogContent, DialogTitle, makeStyles, TableCell, TableHead, Table, TableRow, TableBody, Box, Typography } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { Config } from '../../utils/Config';
import YesIcon from '@material-ui/icons/Check';
import LoyaltyIcon from '@material-ui/icons/Loyalty';
import { green } from '@material-ui/core/colors';
import useUserProfile from '../../hooks/useUserProfile';
import useViewport from '../../hooks/useViewport';

const useStyles = makeStyles(theme => ({
  intro: {
    marginBottom: theme.spacing(1.5)
  },
  columns: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing(3)
  },
  columnsStacked: {
    flexDirection: 'column',
    gap: theme.spacing(2.5)
  },
  comparison: {
    flex: '1.35 1 0',
    minWidth: 0
  },
  comparisonFull: {
    flex: '1 1 auto',
    width: '100%'
  },
  contribution: {
    flex: '1 1 0',
    minWidth: 0
  },
  tableWrap: {
    marginBottom: theme.spacing(1.5)
  },
  table: {
    width: '100%',
    tableLayout: 'fixed'
  },
  labelCol: {
    width: '42%'
  },
  valueCol: {
    width: '20%'
  },
  sustainingCol: {
    width: '38%'
  },
  wrapCell: {
    whiteSpace: 'normal',
    overflowWrap: 'break-word',
    verticalAlign: 'top',
    padding: theme.spacing(0.75, 1),
    '&:last-child': {
      paddingRight: theme.spacing(1)
    }
  },
  sustainingHead: {
    color: theme.palette.primary.main,
    fontWeight: 600
  },
  sustainingCell: {
    backgroundColor: theme.palette.primary.main + '0a'
  },
  yes: {
    color: green[800]
  },
  optional: {
    color: theme.palette.text.secondary
  },
  amountGroup: {
    marginBottom: theme.spacing(1.5)
  },
  amountTiles: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: theme.spacing(1),
    marginTop: theme.spacing(0.75)
  },
  amountTilesMobile: {
    gridTemplateColumns: '1fr'
  },
  amountTile: {
    minWidth: 0,
    paddingLeft: theme.spacing(0.75),
    paddingRight: theme.spacing(0.75),
    fontSize: '0.8125rem',
    textTransform: 'none',
    whiteSpace: 'nowrap'
  },
  vatNote: {
    display: 'block',
    marginTop: theme.spacing(1.5),
    color: theme.palette.text.secondary
  },
  actionsMobile: {
    flexDirection: 'column-reverse',
    alignItems: 'stretch',
    '& > :not(:first-child)': {
      marginLeft: 0
    }
  },
  mobileHead: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: theme.spacing(1),
    padding: theme.spacing(1, 1.5),
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  mobileRow: {
    padding: theme.spacing(1, 1.5),
    borderBottom: `1px solid ${theme.palette.divider}`,
    '&:last-child': {
      borderBottom: 'none'
    }
  },
  mobileLabel: {
    marginBottom: theme.spacing(0.5)
  },
  mobileValues: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: theme.spacing(1)
  },
  mobileSustaining: {
    textAlign: 'right',
    backgroundColor: theme.palette.primary.main + '0a',
    borderRadius: theme.shape.borderRadius,
    padding: theme.spacing(0, 0.5)
  }
}));

function defaultProductId() {
  const yearly = Config.sustainingMembership.amountsAYear || [];
  const monthly = Config.sustainingMembership.amountsAMonth || [];
  if (yearly.length) {
    return 'sustainyear' + yearly[0];
  }
  if (monthly.length) {
    return 'sustain' + monthly[0];
  }
  return 'sustain10';
}

function MobileComparison({ rows, t, classes }) {
  return <Paper variant='outlined' className={classes.tableWrap}>
    <Box className={classes.mobileHead}>
      <Typography variant='caption'>{t('settings.subscribeDialog.freePlan')}</Typography>
      <Typography variant='caption' className={classes.sustainingHead}>{t('settings.subscribeDialog.sustainingMembership')}</Typography>
    </Box>
    {rows.map(row => <Box key={row.label} className={classes.mobileRow}>
      <Typography variant='body2' className={classes.mobileLabel}>{row.label}</Typography>
      <Box className={classes.mobileValues}>
        <Typography variant='body2' className={row.optional ? classes.optional : undefined}>{row.free}</Typography>
        <Typography variant='body2' className={classes.mobileSustaining}>{row.sustaining}</Typography>
      </Box>
    </Box>)}
  </Paper>;
}

function AmountTiles({ amounts, prefix, productId, onSelect, formatLabel, isMobile }) {
  const classes = useStyles();

  return <Box className={`${classes.amountTiles}${isMobile ? ' ' + classes.amountTilesMobile : ''}`}>
    {amounts.map(amount => {
      const id = prefix + amount;
      const selected = productId === id;
      return <Button
        key={id}
        className={classes.amountTile}
        variant={selected ? 'contained' : 'outlined'}
        color={selected ? 'primary' : 'default'}
        onClick={() => onSelect(id)}
        >
        {formatLabel(amount)}
      </Button>;
    })}
  </Box>;
}

export default function SubscribeDialog({ onClose, benefitsOnly = false }) {
  const classes = useStyles();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const userProfile = useUserProfile();

  const monthlyAmounts = Config.sustainingMembership.amountsAMonth || [];
  const yearlyAmounts = Config.sustainingMembership.amountsAYear || [];
  const yearlyFrom = yearlyAmounts.length ? Math.min(...yearlyAmounts) : null;

  const [ isLoadingOrder, setIsLoadingOrder ] = useState(false);
  const [ productId, setProductId ] = useState(defaultProductId);

  useEffect(() => {
    function resetLoading() {
      setIsLoadingOrder(false);
    }

    window.addEventListener('pageshow', resetLoading);
    window.addEventListener('popstate', resetLoading);
    return () => {
      window.removeEventListener('pageshow', resetLoading);
      window.removeEventListener('popstate', resetLoading);
    };
  }, []);

  function startOrder() {
    const paymentUrl = Config.sustainingMembership.paddle && Config.sustainingMembership.paddle.paymentUrl;
    if (typeof paymentUrl !== 'function' || !userProfile || !userProfile.userId) {
      return;
    }

    const checkoutUrl = paymentUrl(t('landingLocale'))
      + '#userId=' + userProfile.userId
      + '&email=' + encodeURIComponent(userProfile.userProfile.email)
      + '&product=' + productId
      + '&locale=' + t('paddleLocale');

    setIsLoadingOrder(true);
    window.location.assign(checkoutUrl);
  }

  const comparisonRows = [
    {
      label: t('settings.subscribeDialog.supportService', { serviceName: Config.productName }),
      free: t('settings.subscribeDialog.optional'),
      sustaining: <YesIcon fontSize='small' className={classes.yes} />,
      optional: true
    },
    {
      label: t('settings.subscribeDialog.maxJobTimeout'),
      free: `30 ${t('units.long.s')}`,
      sustaining: `5 ${t('units.long.min')}`
    },
    {
      label: t('settings.subscribeDialog.maxRequestSize'),
      free: '64 KB',
      sustaining: '256 KB'
    },
    {
      label: t('settings.subscribeDialog.maxFailures'),
      free: '25',
      sustaining: '200'
    },
    {
      label: t('settings.subscribeDialog.maxStatusPages'),
      free: '5 / 10',
      sustaining: '15 / 20'
    },
    {
      label: t('settings.subscribeDialog.maxApiCallsPerDay'),
      free: '100',
      sustaining: '5000'
    },
    {
      label: t('settings.subscribeDialog.maxNotificationChannels'),
      free: '2',
      sustaining: '25'
    },
    {
      label: t('settings.subscribeDialog.price'),
      free: t('settings.subscribeDialog.free'),
      sustaining: yearlyFrom !== null
        ? t('dashboard.sustainingMembershipFromPrice', { amount: yearlyFrom })
        : t('settings.subscribeDialog.subscriptionPrices')
    }
  ];

  return <Dialog open={true} onClose={onClose} fullWidth maxWidth='md' scroll='paper'>
    <DialogTitle>{t('settings.sustainingMembership')}</DialogTitle>
    <DialogContent dividers>
      <Typography variant='body1' className={classes.intro}>
        {t('settings.subscribeDialog.intro', { serviceName: Config.productName })}
      </Typography>

      <Box className={`${classes.columns}${isMobile ? ' ' + classes.columnsStacked : ''}`}>
        <Box className={`${classes.comparison}${benefitsOnly ? ' ' + classes.comparisonFull : ''}`}>
          {isMobile
            ? <MobileComparison rows={comparisonRows} t={t} classes={classes} />
            : <Paper variant='outlined' className={classes.tableWrap}>
              <Table size='small' className={classes.table}>
                <TableHead>
                  <TableRow>
                    <TableCell className={`${classes.wrapCell} ${classes.labelCol}`} />
                    <TableCell className={`${classes.wrapCell} ${classes.valueCol}`}>{t('settings.subscribeDialog.freePlan')}</TableCell>
                    <TableCell className={`${classes.wrapCell} ${classes.sustainingCol} ${classes.sustainingHead}`}>{t('settings.subscribeDialog.sustainingMembership')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {comparisonRows.map(row => <TableRow key={row.label}>
                    <TableCell className={classes.wrapCell}>{row.label}</TableCell>
                    <TableCell className={`${classes.wrapCell}${row.optional ? ' ' + classes.optional : ''}`}>{row.free}</TableCell>
                    <TableCell className={`${classes.wrapCell} ${classes.sustainingCell}`}>{row.sustaining}</TableCell>
                  </TableRow>)}
                </TableBody>
              </Table>
            </Paper>}

          {!benefitsOnly && <Typography variant='body2' color='textSecondary'>
            {t('settings.subscribeDialog.freeRemains')}
          </Typography>}
        </Box>

        {!benefitsOnly && <Box className={classes.contribution}>
          <Typography variant='subtitle1'>{t('settings.subscribeDialog.chooseAmount')}</Typography>
          <Typography variant='body2' color='textSecondary'>
            {t('settings.subscribeDialog.chooseAmountHint')}
          </Typography>

          {yearlyAmounts.length > 0 && <Box className={classes.amountGroup} mt={1.5}>
            <Typography variant='caption' color='textSecondary'>
              {t('settings.subscribeDialog.yearly')}
            </Typography>
            <AmountTiles
              amounts={yearlyAmounts}
              prefix='sustainyear'
              productId={productId}
              onSelect={setProductId}
              formatLabel={amount => t('settings.subscribeDialog.amountAYear', { amount })}
              isMobile={isMobile}
              />
          </Box>}

          {monthlyAmounts.length > 0 && <Box className={classes.amountGroup}>
            <Typography variant='caption' color='textSecondary'>
              {t('settings.subscribeDialog.monthly')}
            </Typography>
            <AmountTiles
              amounts={monthlyAmounts}
              prefix='sustain'
              productId={productId}
              onSelect={setProductId}
              formatLabel={amount => t('settings.subscribeDialog.amountAMonth', { amount })}
              isMobile={isMobile}
              />
          </Box>}

          <Typography variant='caption' className={classes.vatNote}>
            {t('settings.subscribeDialog.vatNote')}
          </Typography>
        </Box>}
      </Box>
    </DialogContent>
    <DialogActions className={isMobile ? classes.actionsMobile : undefined}>
      <Button autoFocus onClick={onClose} fullWidth={isMobile}>
        {t('common.close')}
      </Button>
      {!benefitsOnly && <Button
        variant='contained'
        color='primary'
        startIcon={isLoadingOrder ? <CircularProgress size={18} color='inherit' /> : <LoyaltyIcon />}
        onClick={startOrder}
        disabled={isLoadingOrder || !userProfile || !userProfile.userId}
        fullWidth={isMobile}
        >
        {t('settings.subscribeDialog.continue')}
      </Button>}
    </DialogActions>
  </Dialog>;
}
