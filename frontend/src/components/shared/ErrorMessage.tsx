interface Props {
  message: string;
}

export function ErrorMessage({ message }: Props) {
  return (
    <div role="alert" style={{ color: '#c92006', padding: '1rem', border: '1px solid #c92006', borderRadius: 4 }}>
      {message}
    </div>
  );
}
