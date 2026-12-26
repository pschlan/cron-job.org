import React from 'react';
import { Breadcrumbs as MaterialBreadcrumbs, makeStyles, Link } from '@material-ui/core';
import { Link as RouterLink } from 'react-router-dom';

const useStyles = makeStyles((theme) => ({
  breadcrumbs: {
    marginBottom: theme.spacing(1.5),
    color: theme.palette.text.secondary,
    fontSize: '0.875rem'
  }
}));

export default function Breadcrumbs({ items }) {
  const classes = useStyles();

  return <MaterialBreadcrumbs aria-label="breadcrumb" className={classes.breadcrumbs}>
    {items.filter(item => !!item).map((item, itemNo) =>
      <Link key={itemNo} color="inherit" to={item.href} component={RouterLink}>{item.text}</Link>)}
  </MaterialBreadcrumbs>;
};
