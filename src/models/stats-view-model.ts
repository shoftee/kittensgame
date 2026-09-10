export interface StatRowView {
  name: string;
  title: string;
  value: string;
}

export interface StatGroupView {
  title: string;
  stats: StatRowView[];
}
