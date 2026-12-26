// Visual grammar only; core/service own language validation and meaning.
module.exports=grammar({
 name:'abstractlang',extras:$=>[/[ \t]+/],
 rules:{
  source_file:$=>seq(repeat(seq(optional($.line),$._newline)),optional($.line)),
  _newline:$=>/\r?\n/,
  line:$=>repeat1(choice($.word,$.judgment_operator,$.dot,$.colon,$.marker,$.comment,$.string,$.symbol)),
  word:$=>/[\p{L}\p{N}_-][\p{L}\p{N}\p{M}_-]*/,
  judgment_operator:$=>choice('::','!'),dot:$=>'.',colon:$=>':',
  marker:$=>choice('#','@','>','='),comment:$=>token(prec(2,/\/\/[^\r\n]*/)),
  string:$=>token(choice(/"([^"\\\r\n]|\\.)*"/,/'([^'\\\r\n]|\\.)*'/)),
  symbol:$=>/[^ \t\r\n\p{L}\p{N}\p{M}_-]/,
 }
});
