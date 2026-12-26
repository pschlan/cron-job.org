import React from 'react';
import { useSelector } from 'react-redux';
import { Switch, Route, Redirect, Link as RouterLink } from 'react-router-dom';
import Login from './Login';
import Container from '@material-ui/core/Container';
import { makeStyles, Box, Link, Paper, useTheme } from '@material-ui/core';
import logo from '../../resources/logo.png';
import logoDarkBg from '../../resources/logo-darkbg.png';
import { Config } from '../../utils/Config';
import Footer from '../misc/Footer';
import SessionKeepalive from './SessionKeepalive';
import ConfirmEmailChange from './ConfirmEmailChange';
import ConfirmNotificationChannel from './ConfirmNotificationChannel';
import LostPassword from './LostPassword';
import ResetPassword from './ResetPassword';
import Signup from './Signup';
import ConfirmAccount from './ConfirmAccount';

const useStyles = makeStyles(themes => ({
  root: {
    minHeight: '100vh',
    backgroundColor: themes.palette.background.default,
    paddingBottom: themes.spacing(4)
  },
  paper: {
    marginTop: themes.spacing(8),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  formPaper: {
    width: '100%',
    padding: themes.spacing(3),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  logo: {
    width: '100%',
    maxWidth: 280,
    marginBottom: themes.spacing(3)
  }
}));

export default function Authenticator({ children }) {
  const auth = useSelector(state => state.auth);
  const classes = useStyles();
  const theme = useTheme();
  const authLogo = theme.palette.type === 'dark' ? logoDarkBg : logo;

  return <>
    {auth && auth.session ? <><SessionKeepalive />{children}</> : <>
      <div className={classes.root}>
        <Container component="main" maxWidth="xs">
          <div className={classes.paper}>
            <Link component={RouterLink} to='/'><img src={authLogo} alt={Config.productName} className={classes.logo} /></Link>
            <Paper className={classes.formPaper}>
              <Box width='100%'>
                <Switch>
                  <Route path="/signup" component={Signup} />
                  <Route path="/login" component={Login} />
                  <Route path="/lostPassword" exact component={LostPassword} />
                  <Route path="/confirmAccount/:token" exact component={ConfirmAccount} />
                  <Route path="/confirmEmailChange/:token" exact component={ConfirmEmailChange} />
                  <Route path="/confirmNotificationChannel/:token" exact component={ConfirmNotificationChannel} />
                  <Route path="/resetPassword/:token" exact component={ResetPassword} />
                  <Redirect to="/login" />
                </Switch>
              </Box>
            </Paper>
          </div>
          <Box mt={6}>
            <Footer narrow={true} />
          </Box>
        </Container>
      </div>
    </>}
  </>;
}
