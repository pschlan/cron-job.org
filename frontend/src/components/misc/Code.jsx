import React from 'react';
import { Box, makeStyles } from '@material-ui/core';

const useStyles = makeStyles(theme => ({
  code: {
    marginBottom: theme.spacing(1),
    padding: theme.spacing(1),
    height: theme.spacing(20),
    overflowY: 'scroll',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    whiteSpace: 'pre-wrap',
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: theme.shape.borderRadius
  }
}));

export default function Code({ children, height = null }) {
  const classes = useStyles();
  return <Box className={classes.code} style={{height}}>
    {children}
  </Box>;
}
